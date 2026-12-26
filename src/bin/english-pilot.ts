#!/usr/bin/env node
async function main(): Promise<void> {
  if (process.argv[2] === 'serve' && process.argv[3] === '--mcp') {
    const { serveMcpStdio } = await import('../adapters/mcp-stdio.js');
    return serveMcpStdio();
  }
  const { runCliFromProcess } = await import('../adapters/cli.js');
  return runCliFromProcess();
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
