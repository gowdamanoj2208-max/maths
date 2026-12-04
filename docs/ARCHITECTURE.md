# Architecture

## Main modules

- src/data/cases.ts defines five fictional cases, their entities, relationships, citations, interviews, event constraints, and mathematical tasks.
- src/engine/math.ts contains framework-independent matrix and graph algorithms.
- src/engine/challenges.ts evaluates each authored challenge from the currently available graph.
- src/engine/caseValidation.ts validates custom case JSON and checks reference, reachability, and cycle rules.
- src/stores/game.ts uses Zustand persistence for per-case discoveries, notes, scores, timeline order, transcript, hypotheses, and unlock state.
- src/components/InvestigationGraph.tsx owns the Cytoscape instance and its layouts, controls, status styling, selection, and cleanup.
- src/components/ErrorBoundary.tsx catches render failures and provides an accessible recovery action.
- src/App.tsx composes the route views and custom-case editor; the Cytoscape view is loaded on demand to keep the initial bundle smaller.
- src/style.css supplies the responsive dark intelligence-workspace styling.
- vite.config.ts configures Vite and the Vitest unit-test scope; playwright.config.ts configures browser journeys.

## Data flow

Canonical case data is read-only during normal play. Examination adds evidence IDs to the per-case store. The graph view derives visible evidence nodes and evidence-cited relationships from those IDs plus authored interview relationship reveals. Matrix statistics and case challenges derive from the same visible graph. Player hypotheses are stored separately and are not fed to canonical adjacency or verdict scoring.

`CaseFile.directed` supplies the default direction for a relationship. `Link.directed` can override that default per edge; import/export, the creator, adjacency/path algorithms, and graph arrow styling retain mixed directed and undirected relationships.

The graph canvas is paired with a keyboard-accessible disclosure listing visible entities and relationships. Entity entries expose inspect and pin/release actions; relationship entries state endpoints, direction, verification status, and source evidence. The canvas remains a pointer-operated visualization. The creator preview positions its disclosure below wrapped toolbar rows so it does not cover controls.

Interviews filter questions by evidence prerequisites, prior dialogue, revealed relationships, challenge completion, and evidence presented to that specific person. Asking a permitted question writes a transcript ID once, then applies its authored clue and relationship rewards. Each built-in case has one alternate witness route, one compound-evidence culprit clarification, and a post-challenge reflection. Timeline order is stored per case; event detail and person/location metadata used by filters remain masked until their cited evidence is discovered. Verdict points are calculated from the canonical suspect, selected evidence IDs, ordering constraints, and the computed challenge.

## Custom-case data flow

The creator edits a local CaseFile-shaped object and displays validator errors and warnings. Drafts, published cases, and playtest case data use separate localStorage registries. A playtest receives an isolated case ID and its own per-case progress. Return-to-editor state is carried through sessionStorage. JSON is bounded and parsed as data; it is never run as code.

Deleting an entity asks for confirmation and displays the affected relationships, branches, events, prerequisites, solution references, and challenge fields before applying cleanup. Authors must review the resulting case explanation and validation output.

## Persistence and security

The investigation store uses the local key crimematrix-save and version 4 persistence. Migrations normalize older evidence-presentation keys; corrupted serialized data is backed up and triggers a recovery notice; incomplete fields are sanitized. Custom registries are client-side browser storage. The application is a casual fictional game, not a secure competition: a user can edit local storage or inspect the bundled solutions. No real-world identity or criminality analysis is present.

## Deployment and checks

Vite builds a static SPA to `dist`; `vercel.json` rewrites client-side paths to the application entry point. The final release verification reports 47/47 unit tests, a successful build, 25/25 Playwright tests, zero axe WCAG 2.2 A/AA tagged violations across nine routes and representative states, and a separate passing production-preview refresh check. All nine routes pass horizontal-overflow checks at eight viewport sizes and six mobile emulation profiles; native Edge zoom was visually checked from 100% through 200%. The main bundle is 416.63 kB (125.07 kB gzip) and the lazy graph chunk is 450.12 kB (142.37 kB gzip). No hosted deployment was performed. Human fairness sessions, screen-reader speech review, physical-device checks, and complete accessibility conformance evaluation remain open; online registry advisories could not be reached, while cached offline audit data reports no known vulnerabilities. See IMPLEMENTATION_CHECKLIST.md.
