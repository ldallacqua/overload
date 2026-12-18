# 0004 — One AI design review per feature

- Status: Accepted
- Date: 2026-12-18

## Context

Overload is used mid-workout on a phone, so UI and UX quality matter as much as correct logic. Most of the
code is written by AI agents, and tests and lint can't judge layout, motion, tone or visual consistency. AI
reviews also cost usage: running several reviewer agents per feature quickly hits tool limits.

## Decision

- Every new feature gets a design review by **one** AI agent acting as a UI/UX, motion and art-direction
  specialist. It covers flow, layout, typography, color, art direction, motion, states, errors, accessibility
  and copy, and gives an honest critique.
- **Exactly one reviewer, one pass.** No parallel reviewers, no reviewer per screen or topic, and the reviewer
  starts no agents of its own. To recheck, continue the same reviewer.
- The reviewer is read-only and reports findings by severity. The implementing agent fixes blockers and
  majors before the feature is done.
- The brief lives in [docs/design-review.md](../design-review.md) so every tool reviews the same way.
  Tool-specific reviewer files (such as `.claude/agents/design-reviewer.md`) only point to it.
- Tools without sub-agents run the review as a separate step in the reviewer role.

## Consequences

- Features take one extra step, and design problems are caught before users see them.
- The review is advisory judgment, not a gate tooling can enforce: the pull request template asks for it.
- Raising the limit (more reviewers, more passes) needs a new ADR.
