# English Pilot native MCP entry

The native entry is optional for Unix source installations. It uses only this
checkout. The regular installation and client configuration remain usable.
Stdio loads only the requested handler group. The synchronous library API stays available.

From the repository root with stable Rust, Python 3.9+ and project prerequisites
installed, run

```sh
pnpm install --frozen-lockfile
pnpm run build:mcp-native
python3 -B tools/mcp-stdio/tests/stdio.py -v
```

Set the client command to the absolute path of `tools/mcp-stdio/run`.
Use an empty argument list. The entry selects the built Node.js server from this checkout.
To roll back, restore the original client command and arguments and reconnect
when idle. The script also falls back to the regular backend when the native
binary is absent.

The build probes four protocol versions in a temporary home and writes a private
catalog under `target/release`. No business tools are called. A missing or stale
catalog, changed command, or replaced build runs the real backend directly.
Only static tool discovery is cached. Unsupported protocol versions and
paginated results go to the backend. Rebuild after a dependency or runtime
change. Never commit generated catalogs or copy them across machines.

## Session behavior

Each client keeps its own working directory, environment, stdin and stdout.
The backend is released after 12 idle seconds following discovery or 600 idle
seconds after a business call. Outstanding requests, subscriptions, tasks and
server messages prevent idle shutdown. Waking a legacy session replays the
handshake only. Modern requests carry their own protocol information. No
business call is retried, including after an unexpected child exit.

The Rust transport and subprocess tests are vendored here so a source checkout
can build and test independently. Update the lockfile with the sources. Keep
the project-specific build and run scripts local to this repository.
