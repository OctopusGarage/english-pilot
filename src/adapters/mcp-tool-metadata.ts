import type { McpToolDefinition, McpToolName } from './mcp-tool-types.js';
import { integrationsMcpToolDefinitions } from './mcp-tools-integrations.js';
import { learningMcpToolDefinitions } from './mcp-tools-learning.js';
import { projectMcpToolDefinitions } from './mcp-tools-project.js';
import { voiceMcpToolDefinitions } from './mcp-tools-voice.js';

// Preserve public discovery order without loading the CLI or business handlers.
export const toolRoutes = {
  english_analyze_text: 'language',
  english_status: 'project',
  english_roadmap: 'project',
  english_roadmap_next: 'project',
  english_roadmap_env_template: 'project',
  english_external_validation_bundle: 'project',
  english_external_validation_bundle_verify: 'project',
  english_config_profiles: 'project',
  english_config_use: 'project',
  english_config_profile_status: 'project',
  english_config_progression_suggestion: 'project',
  english_config_progression_apply: 'project',
  english_rewrite_text: 'language',
  english_pronounce_text: 'language',
  english_method_templates: 'learning',
  english_extract_lesson: 'learning',
  english_record_learning_item: 'learning',
  english_record_method_template: 'learning',
  english_review_queue: 'learning',
  english_review_due: 'learning',
  english_review_upcoming: 'learning',
  english_daily_review: 'learning',
  english_daily_check: 'learning',
  english_daily_pack: 'learning',
  english_input_history: 'learning',
  english_notes_history: 'learning',
  english_learning_brief: 'learning',
  english_mark_review: 'learning',
  english_update_review_item: 'learning',
  english_remove_review_item: 'learning',
  english_review_cleanup: 'learning',
  english_integration_targets: 'integration',
  english_integration_credential_policy: 'integration',
  english_integration_delivery_mode: 'integration',
  english_integration_daily_pack: 'integration',
  english_integration_dry_run: 'integration',
  english_integration_preflight: 'integration',
  english_integration_send_readiness: 'integration',
  english_integration_send: 'integration',
  english_integration_account_guide: 'integration',
  english_integration_account_validate: 'integration',
  english_integration_validation_history: 'integration',
  english_integration_message_coaching: 'integration',
  english_integration_event_coaching: 'integration',
  english_integration_deliver: 'integration',
  english_record_voice_practice: 'voice',
  english_doctor: 'project',
  english_voice_providers: 'voice',
  english_voice_stt_policy: 'voice',
  english_voice_stt_contract: 'voice',
  english_voice_stt_validate: 'voice',
  english_voice_stt_assess_provider: 'voice',
  english_voice_stt_assessment_history: 'voice',
  english_voice_stt_provider_contract_draft: 'voice',
  english_voice_stt_wrapper_template: 'voice',
  english_voice_preflight: 'voice',
  english_voice_transcribe: 'voice',
  english_voice_practice_from_audio: 'voice',
  english_coaching_context: 'language',
} as const;
export type EnglishPilotMcpToolName = keyof typeof toolRoutes;
export type EnglishPilotMcpToolDefinition = McpToolDefinition;

export function listMcpTools(): EnglishPilotMcpToolName[] {
  return Object.keys(toolRoutes) as EnglishPilotMcpToolName[];
}

const definitions = new Map<McpToolName, McpToolDefinition>();
for (const group of [
  learningMcpToolDefinitions,
  projectMcpToolDefinitions,
  integrationsMcpToolDefinitions,
  voiceMcpToolDefinitions,
]) {
  for (const definition of group) {
    if (definitions.has(definition.name)) throw new Error(`Duplicate MCP tool definition: ${definition.name}`);
    definitions.set(definition.name, definition);
  }
}

export function listMcpToolDefinitions(): readonly McpToolDefinition[] {
  return listMcpTools().map((name) => {
    const definition = definitions.get(name);
    if (!definition) throw new Error(`Missing MCP tool definition: ${name}`);
    return definition;
  });
}
