# Technical Preferences

<!-- project.yaml at the repo root is the machine-readable source of truth for
     engine, specialists, naming, performance, platform, and testing.framework.
     This file is the human-readable LEGACY FALLBACK: agents and skills resolve
     each key from project.yaml first and fall back here only when the
     project.yaml key is absent. /setup-engine dual-writes both.
     Forbidden patterns and allowed libraries are NOT migrated — they live only
     in this file. Populated by /setup-engine; updated as decisions are made. -->

## Engine & Language

- **Engine**: Web (Vite 8.3.4, TypeScript 7.0.2, three.js 0.186.1)
- **Language**: TypeScript
- **Rendering**: three.js (WebGL), WebXR on Meta Quest 3
- **Physics**: none (the game's own rules.ts: circle against rectangles)

## Input & Platform

<!-- Written by /setup-engine. Read by /ux-design, /ux-review, /test-setup, /team-ui, and /dev-story -->
<!-- to scope interaction specs, test helpers, and implementation to the correct input methods. -->

- **Target Platforms**: Web (WebXR on Meta Quest 3 browser; desktop browser for development and checks)
- **Input Methods**: Quest controllers (thumbsticks, trigger, A/B), keyboard and mouse, head pose; microphone (optional)
- **Primary Input**: VR controllers (left stick walks, right stick snap-turns, trigger/A confirms)
- **Gamepad Support**: Partial
- **Touch Support**: None
- **Platform Notes**: Every screen is readable in the headset (canvas textures in 3D, not DOM only); the game must be fully playable without the microphone; no hover-only interactions; text large enough at 2 m.

## Naming Conventions

- **Classes**: PascalCase (`GameHook`)
- **Variables**: camelCase (`newState()`)
- **Signals/Events**: `on<Event>`
- **Files**: kebab-case (`rules.ts`)
- **Scenes/Prefabs**: kebab-case (.glb files named for the thing, e.g. `boss-banh-bao.glb`)
- **Constants**: SCREAMING_SNAKE (`STEP`)

## Performance Budgets

- **Target Framerate**: 72 fps on Meta Quest 3 (90 on desktop)
- **Frame Budget**: 13.9 ms at 72 fps
- **Draw Calls**: under 150 per frame on Quest (confirm with /perf-profile)
- **Memory Ceiling**: under 512 MB of textures and meshes on Quest (confirm on device)

## Testing

- **Framework**: Vitest (unit) and Playwright (integration) on the single-file build
- **Minimum Coverage**: [TO BE CONFIGURED]
- **Required Tests**: Balance formulas, gameplay systems, networking (if applicable)

## Forbidden Patterns

<!-- Add patterns that should never appear in this project's codebase -->
- [None configured yet — add as architectural decisions are made]

## Allowed Libraries / Addons

<!-- Add approved third-party dependencies here -->
- [None configured yet — add as dependencies are approved]

## Architecture Decisions Log

<!-- Quick reference linking to full ADRs in docs/architecture/ -->
- [No ADRs yet — use /architecture-decision to create one]

## Engine Specialists

<!-- Written by /setup-engine when engine is configured. -->
<!-- Read by /code-review, /architecture-decision, /architecture-review, and team skills -->
<!-- to know which specialist to spawn for engine-specific validation. -->

- **Primary**: lead-programmer (Web has no engine specialist agent)
- **Language/Code Specialist**: lead-programmer
- **Shader Specialist**: lead-programmer
- **UI Specialist**: lead-programmer (screens as canvas textures in 3D)
- **Additional Specialists**: none
- **Routing Notes**: Engine work and API checks go to lead-programmer against docs/engine-reference/web/.

### File Extension Routing

<!-- Skills use this table to select the right specialist per file type. -->
<!-- If a row says [TO BE CONFIGURED], fall back to Primary for that file type. -->

| File Extension / Type | Specialist to Spawn |
|-----------------------|---------------------|
| Game code (primary language) | [TO BE CONFIGURED] |
| Shader / material files | [TO BE CONFIGURED] |
| UI / screen files | [TO BE CONFIGURED] |
| Scene / prefab / level files | [TO BE CONFIGURED] |
| Native extension / plugin files | [TO BE CONFIGURED] |
| General architecture review | Primary |
