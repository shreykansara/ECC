'use strict';

const { normalizeAgentTools } = require('../agent-tools');

const EDITOR_TOOL_NAMES = Object.freeze({
  Read: 'view_file',
  ReadFile: 'view_file',
  NotebookRead: 'view_file',
  Write: 'write_to_file',
  Edit: 'replace_file_content',
  MultiEdit: 'replace_file_content',
  Bash: 'run_command',
  WebSearch: 'search_web',
});

const CLI_TOOL_NAMES = Object.freeze({
  Read: 'read_file',
  ReadFile: 'read_file',
  NotebookRead: 'read_file',
  Write: 'write_file',
  Edit: 'edit_file',
  MultiEdit: 'edit_file',
  Grep: 'grep_search',
  Glob: 'find_by_name',
  Bash: 'run_command',
  WebSearch: 'search_web',
  WebFetch: 'read_url_content',
  Task: 'invoke_subagent',
});

const TOOL_NAMES = Object.freeze({
  Read: 'view_file',
  ReadFile: 'view_file',
  NotebookRead: 'view_file',
  Write: 'write_to_file',
  Edit: 'replace_file_content',
  MultiEdit: 'replace_file_content',
  Grep: 'grep_search',
  Glob: 'find_by_name',
  Bash: 'run_command',
  WebSearch: 'search_web',
  WebFetch: 'read_url_content',
});

const MODEL_NAMES = Object.freeze({
  haiku: 'flash',
  sonnet: 'pro',
  opus: 'pro',
});

function resolveToolMap(runtimeOrOptions) {
  const runtime = typeof runtimeOrOptions === 'string'
    ? runtimeOrOptions
    : (runtimeOrOptions?.runtime || runtimeOrOptions?.capability || process.env.ANTIGRAVITY_RUNTIME || 'project');

  if (runtime === 'editor') return EDITOR_TOOL_NAMES;
  if (runtime === 'cli') return CLI_TOOL_NAMES;
  return TOOL_NAMES;
}

function splitFrontmatter(source, label) {
  const raw = String(source || '');
  const match = raw.match(/^---(\r?\n)([\s\S]*?)\r?\n---(\r?\n)/);
  if (!match) {
    throw new Error(`Cannot adapt Antigravity agent ${label}: missing YAML frontmatter`);
  }

  // Keep YAML loading behind the transform boundary. Public help commands load
  // the installer graph without executing a transform, including in hermetic
  // packed-artifact checks where runtime dependencies are intentionally absent.
  const frontmatter = require('js-yaml').load(match[2]);
  if (!frontmatter || typeof frontmatter !== 'object' || Array.isArray(frontmatter)) {
    throw new Error(`Cannot adapt Antigravity agent ${label}: frontmatter must be an object`);
  }

  return {
    frontmatter,
    body: raw.slice(match[0].length),
    headerEol: match[1],
    trailingFenceEol: match[3],
  };
}

const ANTIGRAVITY_NATIVE_TOOLS = new Set([
  'read_file',
  'write_file',
  'edit_file',
  'grep_search',
  'find_by_name',
  'run_command',
  'search_web',
  'read_url_content',
  'invoke_subagent',
  'view_file',
  'write_to_file',
  'replace_file_content',
  'multi_replace_file_content',
]);

const CLI_TO_EDITOR_TOOLS = Object.freeze({
  read_file: 'view_file',
  write_file: 'write_to_file',
  edit_file: 'replace_file_content',
  run_command: 'run_command',
  search_web: 'search_web',
});

function normalizeToolNames(value, toolMap = CLI_TOOL_NAMES) {
  const isEditor = toolMap === EDITOR_TOOL_NAMES;
  const mapped = [];
  for (const name of normalizeAgentTools(value)) {
    if (Object.hasOwn(toolMap, name)) {
      mapped.push(toolMap[name]);
    } else if (isEditor) {
      if (Object.hasOwn(CLI_TO_EDITOR_TOOLS, name)) {
        mapped.push(CLI_TO_EDITOR_TOOLS[name]);
      } else if (Object.values(EDITOR_TOOL_NAMES).includes(name)) {
        mapped.push(name);
      }
    } else if (ANTIGRAVITY_NATIVE_TOOLS.has(name) || name.startsWith('mcp__')) {
      mapped.push(name);
    }
  }
  return [...new Set(mapped)];
}

function adaptAntigravityAgent(source, label = '<unknown>', options = {}) {
  const { frontmatter, body, headerEol, trailingFenceEol } = splitFrontmatter(source, label);
  const toolMap = resolveToolMap(options);
  const { color: _claudeColor, ...supportedFrontmatter } = frontmatter;
  const adapted = { ...supportedFrontmatter };
  if (Object.hasOwn(frontmatter, 'tools')) {
    adapted.tools = normalizeToolNames(frontmatter.tools, toolMap);
  }
  if (Object.hasOwn(frontmatter, 'model')) {
    adapted.model = Object.hasOwn(MODEL_NAMES, frontmatter.model)
      ? MODEL_NAMES[frontmatter.model]
      : frontmatter.model;
  }
  const serialized = require('js-yaml')
    .dump(adapted, { lineWidth: -1, noRefs: true })
    .trimEnd()
    .replace(/\n/g, headerEol);
  return `---${headerEol}${serialized}${headerEol}---${trailingFenceEol}${body}`;
}

module.exports = {
  adaptAntigravityAgent,
  resolveToolMap,
  EDITOR_TOOL_NAMES,
  CLI_TOOL_NAMES,
  TOOL_NAMES,
  MODEL_NAMES,
};
