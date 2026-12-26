import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { type EnglishPilotMcpToolName, listMcpToolDefinitions, listMcpTools, toolRoutes } from './mcp-tool-metadata.js';

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: 'english-pilot',
    version: '0.1.0',
  });

  for (const tool of listMcpToolDefinitions()) {
    const toolName = tool.name as EnglishPilotMcpToolName;
    server.registerTool(
      toolName,
      {
        description: tool.description,
        inputSchema: tool.inputSchema,
      },
      async (args: Record<string, unknown>) => {
        const result = await dispatch(toolName, args, tool.mode);
        if (!result) throw new Error(`Unknown MCP tool: ${toolName}`);
        return asTextContent(result);
      },
    );
  }

  return server;
}

// Stdio callbacks are asynchronous even for synchronous tools. Load just the
// requested domain here, leaving the synchronous library API unchanged.
async function dispatch(name: EnglishPilotMcpToolName, args: Record<string, unknown>, mode: 'sync' | 'async') {
  switch (toolRoutes[name]) {
    case 'language':
      return (await import('./mcp-language-tool-handlers.js')).handleLanguageMcpTool(name, args);
    case 'learning':
      return (await import('./mcp-learning-tool-handlers.js')).handleLearningMcpTool(name, args);
    case 'project':
      return (await import('./mcp-project-tool-handlers.js')).handleProjectMcpTool(name, args, {
        toolNames: listMcpTools(),
      });
    case 'voice': {
      const voice = await import('./mcp-voice-tool-handlers.js');
      if (mode === 'async') {
        const result = await voice.handleVoiceMcpToolCallAsync(name, args);
        if (result) return result;
      }
      return voice.handleVoiceMcpToolCall(name, args);
    }
    case 'integration': {
      const integration = await import('./mcp-integration-tool-handlers.js');
      if (mode === 'async') {
        const result = await integration.handleIntegrationMcpToolAsync(name, args);
        if (result) return result;
      }
      return integration.handleIntegrationMcpTool(name, args);
    }
  }
}

export async function serveMcpStdio(): Promise<void> {
  const transport = new StdioServerTransport();
  await createMcpServer().connect(transport);
}

function asTextContent(value: unknown): { content: Array<{ type: 'text'; text: string }> } {
  return {
    content: [{ type: 'text', text: JSON.stringify(value, null, 2) }],
  };
}
