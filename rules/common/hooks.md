---
trigger: always_on
---
# Hooks System

## Hook Types

Antigravity supports lifecycle hooks configured in `hooks.json` (workspace `.agents/hooks.json` or global plugin `~/.gemini/config/plugins/ecc/hooks.json`):

- **SessionStart**: Once when a new conversation session starts
- **PreToolUse**: Before tool execution (validation, parameter rewrite, `allow`/`deny`/`ask`)
- **PostToolUse**: After tool execution (tracking, result filtering)
- **PreInvocation** / **PostInvocation**: Before/after model calls
- **Stop**: When execution loop terminates (final verification, `continue`/`allow`)

## Permission & Safety Policies

Use with caution:
- Keep `PreToolUse` safety guards (`pre:bash:dispatcher`, `pre:config-protection`, `pre:edit-write:gateguard-fact-force`) enabled for normal work
- Configure hook profile in `ecc/setup.json` or `ECC_HOOK_PROFILE` (`minimal`, `standard`, `strict`)
- Manage plugin and permission settings in Antigravity Customizations instead of bypassing guards

## Progress & Step Tracking Best Practices

Use Antigravity's `update_steps` and `update_focus` tools to:
- Track progress on multi-step tasks
- Verify understanding of instructions
- Enable real-time steering
- Show granular implementation steps

Step checklists reveal:
- Out of order steps
- Missing items
- Extra unnecessary items
- Wrong granularity
- Misinterpreted requirements
