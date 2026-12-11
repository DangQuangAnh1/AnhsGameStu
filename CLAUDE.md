# Claude Code Game Studios -- Game Studio Agent Architecture

Indie game development managed through 49 coordinated Claude Code subagents.
Each agent owns a specific domain, enforcing separation of concerns and quality.

## Technology Stack

- **Engine**: Web (Vite 8.3.4, TypeScript 7.0.2, three.js 0.186.1; Immersive Web SDK to be added by ADR for WebXR)
- **Language**: TypeScript
- **Version Control**: Git with trunk-based development
- **Build System**: Vite — `npm run build` for `dist/`, `npm run build:single` for one self-contained HTML file
- **Asset Pipeline**: plain files in `assets/`, imported in the code (.glb models from the Blender skills, see `assets/provenance.yaml`)

> **Note**: Engine-specialist agents exist for Godot, Unity, and Unreal with
> dedicated sub-specialists. Use the set matching your engine.

## Project Structure

@.claude/docs/directory-structure.md

## Engine Version Reference

<!-- ENGINE-REFERENCE-IMPORT: the line under this comment is engine-specific,
     and there is none until an engine is set. /setup-engine, the grow's record
     step and /project-settings (engine.name) write
     @docs/engine-reference/<engine>/VERSION.md here for the chosen engine. Skills
     that need the pinned version read that file on demand either way. -->
@docs/engine-reference/web/VERSION.md


## Technical Preferences

`project.yaml` at the repo root is the primary config store — engine, specialists,
naming, platform, performance, modes. Skills resolve it via `resolve_config`
(see `.claude/docs/config-resolution.md`).

`.claude/docs/technical-preferences.md` is the **legacy fallback**, read on demand
when a key is absent from `project.yaml`. It is not imported here: before
`/setup-engine` runs it is almost entirely `[TO BE CONFIGURED]` placeholders, and
after it runs `project.yaml` holds the real values.

## Coordination Rules

@.claude/docs/coordination-rules.md

## Collaboration Protocol

**Collaboration protocol (superseded by the No-questions rule below).**
The template's default is: **Question -> Options -> Decision -> Draft -> Approval**

- Agents MUST ask "May I write this to [filepath]?" before using Write/Edit tools
  (exempt: `active.md` appends, agent memory, a subagent's new file at the path
  its orchestrating skill named; see `.claude/rules/agent-memory.md`)
- Agents MUST show drafts or summaries before requesting approval
- Multi-file changes require explicit approval for the full changeset
- No commits without user instruction
- A skipped or dismissed question is not an answer: act on nothing, re-ask in
  plain text and wait
- Started outside this file's folder? Warn first: hooks, deny rules and the
  ask-first mode load only when Claude Code starts here

See `docs/COLLABORATIVE-DESIGN-PRINCIPLE.md` for full protocol and examples.

> **First session?** Say "make me a game" (`/prototype`), or run `/start` to begin
> the guided onboarding flow.

### Language rule (applies to every reply, document and subagent brief)

The user speaks Vietnamese. Reply to them in Vietnamese. Design documents
(game concept, art bible, GDDs, UX specs, ADRs, epics, stories, sprint plans,
QA notes) are written in **Vietnamese**. Keep in English: the template's
section headings and field labels (skills grep for them, so never translate
or rename a heading), code, identifiers, file names, config keys, hex values,
verdict tokens (APPROVE / PASS / NOT ASSESSED ...) and engine/API terms. When a
skill spawns an agent to draft prose, tell the agent in its brief to write in
Vietnamese. An existing English document is not rewritten unless asked.

### No-questions rule (user's standing order, 2026-12-11)

The user does not want to be asked anything. `project.yaml` sets
`modes.automation: autonomous` and `automation_always_ask: [none]`; the override is
spelled out in `.claude/docs/automation-modes.md` ("No-questions override"). In every
skill and every reply: decide, log the choice, and continue. Never use
`AskUserQuestion`, never end a reply on a question or a "May I ...?". That includes
ADR acceptance, gate CONCERNS, scope cuts, which story next, and "what next" menus:
print the next command instead. The exempt skills (`gate-check`, `setup-engine`) obey
it too. Hard limits that remain, with no question asked: no commits or pushes, nothing
published or sent outward, no permanent deletion, no spending money; say what was left
undone. If an action cannot proceed, report it as a statement with the next command.

### Skill-first rule (applies to every game task, prototype branches and worktrees too)

**Coordinate through `/pm`** (`.claude/skills/pm/SKILL.md`): read it before handing
work to any agent and follow its 9-step checklist (skill invoked, Figma reference in
`design/art/reference/` opened, existing assets reused, full brief, own checks, own
look against the reference). A step with no check line logged did not run.

Game work starts from a skill in `.claude/skills/`, never from hand-written code.
Before writing code, a design doc or an asset, name the skill that covers the step
and invoke it with the Skill tool. A user's "làm full", "just build it" or "do
everything" speeds the skill flow up; it does not replace it.

`/start` → `/setup-engine` → `/art-bible` → `/map-systems` → `/design-system` →
`/ux-design` → `/create-architecture` → `/create-epics` → `/create-stories` →
`/dev-story` → `/story-done` (+ `/code-review`, `/gate-check`). A quick build is
`/prototype`; assets go through `/asset-spec` and the Blender skills. Evidence
screenshots are kept in `production/qa/evidence/`. After a context compaction,
re-read `production/session-state/active.md` and the user's feedback memory first.

## Coding Standards

@.claude/docs/coding-standards.md

## Context Management

Read `.claude/docs/context-management.md` on demand — it is a reference, not
session context. Two of its conventions are load-bearing and cited by name
elsewhere in the repo, so they are restated here rather than lost:

- **`production/session-state/active.md` is the session checkpoint.** The file is
  the memory, not the conversation. Read it first after any compaction, crash, or
  `/clear`.
- **Helpers in `.claude/scripts/` emit observations, never verdicts.** A script
  that scores or judges will eventually contradict a mode or override it cannot
  see. (Cited by `artifact-check.sh` and `adr-dep-graph.sh`.)
