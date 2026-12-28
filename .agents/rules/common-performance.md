---
trigger: always_on
---
# Performance Optimization

## Model Selection Strategy

**Flash (`flash` / `flash_lite`)**:
- Lightweight subagents with frequent invocation
- Simple lookups, file scanning, and high-volume worker tasks

**Pro (`pro` / inherited session model)**:
- Main development work and complex coding tasks
- Orchestrating multi-agent workflows
- Complex architectural decisions, research, and security analysis

## Context Window Management

Avoid last 20% of context window for:
- Large-scale refactoring
- Feature implementation spanning multiple files
- Debugging complex interactions

Lower context sensitivity tasks:
- Single-file edits
- Independent utility creation
- Documentation updates
- Simple bug fixes

Use `/compact` when a session approaches context limits, and leverage Antigravity progressive disclosure (keeping skills on-demand and language rules scoped with `trigger: glob`).

## Planning & Deep Reasoning

For complex tasks requiring deep reasoning:
1. Use `/plan` or `ask_question` to align on requirements and design decisions before editing
2. Break work into phases with `update_steps`
3. Use multiple critique rounds for thorough analysis
4. Use split role subagents via `invoke_subagent` for diverse perspectives

## Build Troubleshooting

If build fails:
1. Use **build-error-resolver** agent
2. Analyze error messages
3. Fix incrementally
4. Verify after each fix
