import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { expect, it, vi } from 'vitest';
import { createMcpServer } from '../../src/adapters/mcp-stdio.js';

const loaded = vi.hoisted(() => vi.fn());
vi.mock('../../src/adapters/mcp-language-tool-handlers.js', async (importOriginal) => {
  loaded();
  return importOriginal();
});

const voiceLoaded = vi.hoisted(() => vi.fn());
vi.mock('../../src/adapters/mcp-voice-tool-handlers.js', async (importOriginal) => {
  voiceLoaded();
  return importOriginal();
});

it('loads only the requested handler groups and reuses them across calls', async () => {
  const server = createMcpServer();
  const client = new Client({ name: 'discovery-test', version: '1' });
  const [a, b] = InMemoryTransport.createLinkedPair();
  try {
    await server.connect(b);
    await client.connect(a);
    const { tools } = await client.listTools();
    expect(tools.some(({ name }) => name === 'english_analyze_text')).toBe(true);
    expect(loaded).not.toHaveBeenCalled();
    const result = await client.callTool({ name: 'english_analyze_text', arguments: { text: 'I am going home.' } });
    expect(result.isError).not.toBe(true);
    expect(loaded).toHaveBeenCalledTimes(1);
    expect(voiceLoaded).not.toHaveBeenCalled();
    for (let i = 0; i < 2; i += 1) {
      const voice = await client.callTool({ name: 'english_voice_providers', arguments: {} });
      expect(voice.isError).not.toBe(true);
    }
    expect(voiceLoaded).toHaveBeenCalledTimes(1);
  } finally {
    await client.close();
    await server.close();
  }
});
