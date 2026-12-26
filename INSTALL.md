# Install

Recommended install or update:

```bash
curl -fsSL https://raw.githubusercontent.com/OctopusGarage/english-pilot/main/install.sh | bash
```

Pin a release:

```bash
curl -fsSL https://raw.githubusercontent.com/OctopusGarage/english-pilot/main/install.sh |
  ENGLISH_PILOT_VERSION=vX.Y.Z bash
```

Install from the npm registry after the package is published:

```bash
pnpm add -g @octopusgarage/english-pilot
english-pilot setup --yes
```

Then connect channels or agent hooks:

```bash
english-pilot install codex --yes
english-pilot install claude --yes
english-pilot wechat setup
english-pilot service install
```

Runtime state lives under `~/.english-pilot`. The release installer puts the app under `~/.english-pilot/app` and creates `~/.local/bin/english-pilot`.

Unix source installations can optionally run `pnpm run build:mcp-native` with stable Rust and Python 3.9+ installed. Set the MCP client command to the absolute path of `tools/mcp-stdio/run` with no arguments. This lets idle clients list tools without keeping Node.js running. See the [native stdio guide](tools/mcp-stdio/README.md) in the source checkout for validation and rollback.

Voice transcription is optional. For Feishu/Lark audio messages, configure `WHISPER_COMMAND` in `~/.english-pilot/.env`; Apple Silicon Macs should use `mlx-whisper`, while Intel Macs should start with `whisper.cpp`. See [docs/voice-stt-install.md](docs/voice-stt-install.md).
