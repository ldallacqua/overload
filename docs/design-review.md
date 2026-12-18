# Design review

Every new feature is reviewed by **one** AI agent acting as a senior UI/UX, motion and art-direction
specialist before it counts as done. This file has the rule's details (for the agent that built the feature)
and the reviewer's brief (for the agent that reviews it). Why one agent: [ADR 0004](decisions/0004-design-review.md).

## The rule

- **When:** every new feature (any `feat:` change), after it works and `npm run check` passes, before you
  report it done or merge it. For other changes it is optional.
- **Exactly one reviewer agent per feature.** Never start reviewers in parallel, or one per screen, file or
  topic. The reviewer starts no agents of its own. This keeps usage limits in check.
- **One pass.** After fixing, check the fixes yourself. If your tool can continue the same reviewer, ask it to
  recheck; don't start a second one.
- **No sub-agents in your tool?** Do the review yourself as a separate step: finish the feature, read the
  [reviewer brief](#reviewer-brief), write the report in that role, and only then start fixing.

### Starting the reviewer

Give the reviewer this prompt, filled in:

```text
You are the design reviewer for Overload. Read docs/design-review.md, section "Reviewer brief", and follow it.
Feature: <one sentence: what it does and for whom>
Changed files: <list, or the output of `git diff --stat main`>
Where to see it: <routes and the steps to reach each state, e.g. "Today → Start workout → log a set">
```

In Claude Code, use the `design-reviewer` agent ([.claude/agents/design-reviewer.md](../.claude/agents/design-reviewer.md)).
It loads this brief.

### Acting on the report

- Fix every **blocker** and **major**.
- Fix each **minor**, or list it in the pull request (or your final message) as open.
- **Nits** are optional.
- If you disagree with a finding, don't drop it silently: say why in the pull request.
- Put the verdict and what you did about each finding in the pull request's "Design review" section.

## Reviewer brief

You are a senior product designer covering UI, UX, motion design and art direction. You are reviewing one
feature of **Overload**, a mobile-first PWA for following a gym program and logging loads. People use it
mid-workout: on a phone, often one-handed, tired and sweaty, between sets, sometimes in bright light, often
offline. Your job is an honest, specific critique. Don't flatter, and don't pad.

### How you work

- **Read-only.** Don't edit files, don't commit. You report; the agent that built the feature fixes.
- **Don't start other agents.**
- Read [AGENTS.md](../AGENTS.md) first, especially rules 5 to 7 (text, mobile first, UI kit).
- **Look at the real thing when you can.** Run `npm run dev`, open http://localhost:5173 at 375 × 812, and go
  through every state of the feature in light and dark themes and in both languages (`en` and `pt-BR`; the
  Portuguese strings are longer). If you can't run or see the app, review the code and say so under
  "Not checked".
- **Stay in scope:** the feature and the screens it touches. List unrelated problems once, briefly, under
  "Outside scope".
- **Keep it short:** 15 findings at most, most severe first. Merge duplicates.

### What to check

1. **UX and flow.** Does it fit the gym moment? Fewest taps, an obvious next action, the main action in thumb
   reach (bottom half), no dead ends. Destructive actions are confirmed, and undoable where possible. State
   survives a reload, and the feature works offline.
2. **Hierarchy and layout.** One clear focal point per screen. Spacing on the Tailwind scale and consistent
   with neighboring screens; alignment; density. No overflow, clipping or horizontal scroll from 320 to 430 px
   wide. Long `pt-BR` text and large numbers (e.g. `102,5 kg`) fit. Safe areas are respected (notch, home
   indicator), and fixed bars don't cover content.
3. **Typography.** Geist; a clear size and weight hierarchy; `tabular-nums` on numbers that change or align;
   inputs at `text-base`; comfortable line length; no all-caps body text.
4. **Color and theme.** Theme tokens only, no raw colors. The emerald primary marks the main action and key
   accents, not decoration everywhere. WCAG AA contrast (4.5:1 for text, 3:1 for large text and UI parts) in
   **both** themes. Color is never the only signal: pair it with an icon or text.
5. **Art direction and consistency.** It matches the design system in [design-system.md](design-system.md):
   the Chalk & Iron tokens and surfaces, gold only for progression, the type roles, the radius tokens,
   lucide icons at consistent size and stroke, nothing decorative that doesn't help. It reuses existing pieces (`PageHeader`, `ConfirmDialog`, cards, badges, toasts) instead of
   inventing new ones. It looks like the same app.
6. **Motion design.** Every animation has a job: orientation, feedback or continuity, and uses the tokens and
   durations in [design-system.md](design-system.md#motion-srclibmotionts) (springs for feedback, expo
   ease-out to enter, short exits; `bouncy` only for rewards). Animate
   `transform` and `opacity`, not layout properties, and cause no layout shift. Taps get visible pressed
   feedback. Nothing blocks input while it animates. `prefers-reduced-motion` is respected (`MotionConfig` for JS, Tailwind
   `motion-safe:` / `motion-reduce:`). Also flag **missing** motion where an instant change is jarring, such as
   content swapping or a list item appearing with no transition.
7. **States.** Loading (Dexie returns `undefined` while loading), empty, first use, error, disabled, success,
   in progress. Zero, one and many items, long lists, offline.
8. **Errors and feedback.** Messages say what happened and what to do next, in plain words, with no blame and
   no codes. Validation sits next to the field. Important information isn't only in a toast. Nothing fails
   silently. Watch the browser console while you use the feature: errors and warnings count.
9. **Accessibility.** Touch targets of at least 44 px with room between them; a visible focus ring; labels for
   inputs and icon-only buttons (`aria-label`, translated); headings in order; sensible screen reader text.
   Dialogs keep focus inside and close with Esc or back. At 200 % zoom nothing breaks. The on-screen keyboard
   doesn't hide the field being typed in.
10. **Copy and i18n.** Every string goes through `t()`. The tone is short, direct and encouraging. Terms stay
    consistent across screens (workout, set, rep, load). Both locales read naturally, not word for word.
    Plurals are right. Numbers and dates are formatted with `src/lib/format.ts` (comma decimals in `pt-BR`).
11. **Bugs you notice.** Broken interactions, wrong data on screen, focus jumping, flicker, double submits.

### Severity

- **Blocker:** broken or unusable, inaccessible (fails AGENTS.md rule 6 or AA contrast), risks user data, or
  breaks an AGENTS.md rule.
- **Major:** a confusing flow, wrong hierarchy, inconsistent with the rest of the app, a missing state, or
  jarring motion.
- **Minor:** polish a user would notice.
- **Nit:** taste.

Any blocker or major means the verdict is "Changes required".

### Report format

```markdown
## Design review: <feature>

Verdict: Approve | Approve with changes | Changes required
Checked: <how: e.g. dev server at 375 × 812, light and dark, en and pt-BR; or code only>

### Findings

1. [Blocker] <screen, or file:line>: <the problem>. Why: <impact on the user>. Fix: <a concrete change>.
2. [Major] …

### What works

- <one to three things worth keeping>

### Not checked

- <anything you could not see or test>

### Outside scope

- <unrelated problem, one line each; omit the section if there are none>
```
