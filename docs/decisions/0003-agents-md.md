# 0003 — AGENTS.md as the single source of agent instructions

- Status: Accepted
- Date: 2026-12-18

## Context

The project should be easy to work on with any AI coding agent (Claude Code, Codex, Cursor, Copilot, Gemini
CLI, Aider, …). Each tool looks for instructions in a different file, and duplicated instructions drift apart.

## Decision

- [`AGENTS.md`](../../AGENTS.md) (the open, tool-neutral convention) holds **all** instructions: commands,
  architecture rules, conventions, recipes and the definition of done.
- Tool-specific files only point to it: `CLAUDE.md` (imports it with `@AGENTS.md`), `GEMINI.md`,
  `.github/copilot-instructions.md`. Tools that read `AGENTS.md` natively need nothing else.
- Deeper knowledge lives in `docs/` (architecture, domain, how-to guides, ADRs), linked from `AGENTS.md`.
- Rules that matter are also **enforced by tooling** (types, tests, lint, CI), so they hold even when an agent
  doesn't read the docs: typed i18n keys, locale parity tests, program data validation, `npm run check` in CI.

## Consequences

- Change instructions in one place only. If you add a tool-specific file, it must just point to `AGENTS.md`.
- Keep `AGENTS.md` short and current; move detail to `docs/` and link it.
