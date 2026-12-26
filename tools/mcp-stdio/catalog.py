"""Capture static discovery from this checkout. Never call business tools."""

import json
import os
from pathlib import Path
import select
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "tools/mcp-stdio/target/release/catalog.json"


def probe(command, version, home):
    env = dict(os.environ, HOME=home, GIT_ALLOW_PROTOCOL="file", GIT_TERMINAL_PROMPT="0")
    child = subprocess.Popen(
        command, cwd=home, env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, bufsize=0
    )

    def send(ident, method, **params):
        request = dict(jsonrpc="2.0", method=method, params=params)
        if ident is not None:
            request["id"] = ident
        child.stdin.write(json.dumps(request).encode() + b"\n")
        if ident is None:
            return None
        if not select.select([child.stdout], [], [], 60)[0]:
            raise TimeoutError(method)
        response = json.loads(child.stdout.readline())
        if response.get("id") != ident:
            raise ValueError("unexpected discovery message")
        return response

    try:
        discovery = send(1, "server/discover")
        if discovery.get("error") != {"code": -32601, "message": "Method not found"}:
            raise ValueError("server/discover requires live negotiation")
        init = send(
            2, "initialize", protocolVersion=version, capabilities={},
            clientInfo={"name": "catalog-builder", "version": "1"},
        )["result"]
        send(None, "notifications/initialized")
        tools = send(3, "tools/list")["result"]
        if set(init["capabilities"]) != {"tools"} or not tools["tools"] or tools.get("nextCursor"):
            raise ValueError("expected a single static tool catalog")
        return init, tools
    finally:
        child.stdin.close()
        try:
            child.wait(5)
        except subprocess.TimeoutExpired:
            child.kill()
            child.wait()
        child.stdout.close()


def stamps(command):
    files = [
        Path(command[0]), ROOT / "package.json", ROOT / "pnpm-lock.yaml",
        ROOT / "node_modules/@modelcontextprotocol/sdk/package.json",
        *sorted((ROOT / "dist" / "src").rglob("*.js")),
    ]
    result = {}
    for file in files:
        info = file.stat()
        result[str(file)] = [info.st_size, info.st_mtime_ns, info.st_ino]
    return result


def build(command):
    data = {"command": command, "files": stamps(command), "versions": {}}
    with tempfile.TemporaryDirectory() as home:
        for version in ["2024-11-05", "2025-03-26", "2025-06-18", "2025-11-25"]:
            init, tools = probe(command, version, home)
            if tools != data.setdefault("tools", tools):
                raise ValueError("tool catalog varies by protocol")
            data["versions"][version] = init
    if data["files"] != stamps(command):
        raise RuntimeError("backend changed during discovery")
    with tempfile.NamedTemporaryFile(mode="w", dir=OUTPUT.parent, delete=False) as f:
        json.dump(data, f)
    os.replace(f.name, OUTPUT)
    print(f"Verified {len(data['tools']['tools'])} tools across {len(data['versions'])} versions")


if __name__ == "__main__":
    build(sys.argv[1:])
