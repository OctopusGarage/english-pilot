import { listMcpTools, listMcpToolDefinitions, toolRoutes, type EnglishPilotMcpToolName } from './mcp-tool-metadata.js';
export {
  listMcpTools,
  listMcpToolDefinitions,
  type EnglishPilotMcpToolName,
  type EnglishPilotMcpToolDefinition,
} from './mcp-tool-metadata.js';
import type { IntegrationFetch } from '../integrations/network-sender.js';
import { handleIntegrationMcpTool, handleIntegrationMcpToolAsync } from './mcp-integration-tool-handlers.js';
import { handleLanguageMcpTool } from './mcp-language-tool-handlers.js';
import { handleLearningMcpTool } from './mcp-learning-tool-handlers.js';
import { handleProjectMcpTool } from './mcp-project-tool-handlers.js';
import type { McpToolDefinition, McpToolName } from './mcp-tool-types.js';
import { handleVoiceMcpToolCall, handleVoiceMcpToolCallAsync } from './mcp-voice-tool-handlers.js';

export interface McpAsyncOptions {
  env?: NodeJS.ProcessEnv;
  fetch?: IntegrationFetch;
}

type SyncMcpToolHandler = (name: McpToolName, args: Record<string, unknown>) => Record<string, unknown> | undefined;

type AsyncMcpToolHandler = (
  name: McpToolName,
  args: Record<string, unknown>,
  options: McpAsyncOptions,
) => Promise<Record<string, unknown> | undefined>;

export interface McpToolCatalogEntry {
  definition: McpToolDefinition;
  invokeSync: (args: Record<string, unknown>) => Record<string, unknown>;
  invokeAsync: (args: Record<string, unknown>, options?: McpAsyncOptions) => Promise<Record<string, unknown>>;
}

const handlers: Record<
  (typeof toolRoutes)[EnglishPilotMcpToolName],
  { sync: SyncMcpToolHandler; async?: AsyncMcpToolHandler }
> = {
  project: { sync: (name, args) => handleProjectMcpTool(name, args, { toolNames: listMcpTools() }) },
  learning: { sync: handleLearningMcpTool },
  language: { sync: handleLanguageMcpTool },
  integration: { sync: handleIntegrationMcpTool, async: handleIntegrationMcpToolAsync },
  voice: { sync: handleVoiceMcpToolCall, async: handleVoiceMcpToolCallAsync },
};

const mcpToolCatalogEntries = buildMcpToolCatalog();

export function getMcpToolCatalogEntry(name: McpToolName): McpToolCatalogEntry | undefined {
  return mcpToolCatalogEntries.find((entry) => entry.definition.name === name);
}

export function invokeMcpTool(name: EnglishPilotMcpToolName, args: Record<string, unknown>): Record<string, unknown> {
  const entry = getMcpToolCatalogEntry(name);
  if (!entry) throw new Error(`Unknown MCP tool: ${name}`);
  return entry.invokeSync(args);
}

export async function invokeMcpToolAsync(
  name: EnglishPilotMcpToolName,
  args: Record<string, unknown>,
  options: McpAsyncOptions = {},
): Promise<Record<string, unknown>> {
  const entry = getMcpToolCatalogEntry(name);
  if (!entry) throw new Error(`Unknown MCP tool: ${name}`);
  return entry.invokeAsync(args, options);
}

function buildMcpToolCatalog(): McpToolCatalogEntry[] {
  return listMcpToolDefinitions().map((definition) => {
    const name = definition.name as EnglishPilotMcpToolName;
    const handler = handlers[toolRoutes[name]];
    return {
      definition,
      invokeSync: (args) => invokeSyncHandler(handler.sync, name, args),
      invokeAsync: async (args, options = {}) => {
        if (definition.mode === 'async' && handler.async) {
          const result = await handler.async(name, args, options);
          if (result) return result;
        }
        return invokeSyncHandler(handler.sync, name, args);
      },
    };
  });
}

function invokeSyncHandler(
  handler: SyncMcpToolHandler,
  name: McpToolName,
  args: Record<string, unknown>,
): Record<string, unknown> {
  const result = handler(name, args);
  if (!result) throw new Error(`Unknown MCP tool: ${name}`);
  return result;
}
