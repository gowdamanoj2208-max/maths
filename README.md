# CrimeMatrix — The Mathematics of Mystery

**Every connection is a clue.** CrimeMatrix is a client-side fictional investigation game. Players examine records, trace relationships, analyze the visible network with matrix and graph methods, reconstruct a timeline, question the cast, and submit an evidence-supported verdict. All people, accounts, facilities, and incidents are invented.

![CrimeMatrix investigation graph showing mixed relationship directions and evidence states](docs/screenshots/graph-directions-and-styles.png)

## Problem and proposed solution

Graph theory and matrix methods can feel abstract when taught only as symbols and small disconnected exercises. CrimeMatrix gives those ideas a fictional investigation context: players reveal records, inspect how the evidence-visible relationship network changes, calculate matrix and graph properties, then explain what the results support and what they cannot prove.

The application is a client-side, single-player learning game. It uses five authored fictional mysteries, evidence-gated interviews and timelines, interactive graph and matrix tools, and a scored evidence-supported verdict. All people, accounts, locations, institutions, and incidents are fictional.

## Technology stack

- React 19, TypeScript, and Vite 8 for the browser application and production build.
- React Router 7 for the nine client-side route types.
- Cytoscape.js for the interactive investigation network.
- Zustand for case-scoped local progress and creator storage.
- Vitest and Testing Library for unit/component checks; Playwright and axe-core for browser and accessibility checks.
- Vercel static hosting configuration; no application backend, paid API, or database is required.

## System architecture

Canonical case data lives in `src/data/cases.ts`. Pure matrix, graph, and validation logic is in `src/engine/`. React route views derive the evidence-visible network from case data plus player discoveries in the Zustand store. The board's Cytoscape graph and Matrix Intelligence calculations consume the same visible entities and relationships. Browser storage keeps each investigation, drafts, published custom cases, and isolated playtests; imported JSON is parsed and structurally validated as data.

## Available mysteries

| Mystery | Case-specific mathematics task |
| --- | --- |
| The Vanishing Cipher | Count exact two-edge walks from Mara to the North Archive. |
| The Midnight Gallery | Find a minimum-edge path from Theo to the Portrait Room. |
| The Phantom Transaction | Check for a directed direct link from Luca to the signed batch header. |
| The Silent Laboratory | Calculate the rank of the evidence-visible adjacency matrix. |
| The Blackout Protocol | Count weakly connected components in the current network. |

Each case also has alternate witness clue progression and an authored solution supported by multiple records. Network structure and centrality organize leads; they do not determine guilt.

## What works in the current build

- Nine route types: landing, case archive, investigation board, evidence review, Matrix Intelligence, timeline, interrogation, verdict, and case creator.
- Five authored mysteries with separate casts, evidence, timelines, motives, solutions, and case-specific math challenges. All 25 built-in suspects and witnesses have distinct opening statements and evidence-gated follow-ups; each case also has an alternate witness clue route, a compound-evidence culprit clarification, and a post-challenge reflection. Secondary characters generally have two exchanges, so the full cast does not yet have deep dialogue trees.
- Evidence examination reveals record details, unlocks gated clues, and updates the graph and matrices.
- Cytoscape graph controls: drag, zoom, pan, fit, fullscreen, reset layout, five layouts, node pinning, type and relationship filters, search, neighbor/path highlighting, edge labels, PNG export, and separate player hypotheses.
- Interactive binary, weighted, and directed matrices; each relationship can inherit the case direction default or override it as directed/undirected. Includes mixed-direction graph calculations, powers A⁰ through A⁸, entry inspection, multiplication terms, degree and strength, centrality with eigenvalue and residual, reachability, components, rank, elimination, inverse, determinant, linear-system classification, incidence, before/after comparison, and CSV export.
- Branching interview conditions for discovered and presented evidence, prior answers, revealed relationships, and completed math challenges. The interface distinguishes new, available, locked, and completed questions; transcript IDs and clue rewards are idempotent.
- Progressive, task-specific math hints and case-scoped challenge completion that can unlock a final interview reflection.
- Evidence-gated person/location timeline filters and ordering constraints; verdict scoring for conclusion, evidence, timeline, and the authored math task.
- Custom case create/edit/delete flows, event/dialogue/challenge authoring, structural validation, local drafts and publishing, duplicate, JSON import/export, and isolated playtests.
- Per-case investigation progress and notes stored in browser local storage. Versioned migration, incomplete-state sanitization, and corrupt-save backup/recovery are implemented.

## Run locally

Requirements: Node.js 24 or compatible and npm.

- Install: npm install
- Development server: npm run dev
- Production build: npm run build
- Preview the production build: npm run preview
- Unit tests: npm test
- Install the Playwright browser once: npx playwright install chromium
- End-to-end tests: npm run test:e2e

Vite serves the app. Vercel route rewrites are configured in vercel.json.

## Deploy to Vercel

1. Commit and push the project to the intended GitHub repository from its repository checkout, then import that repository in Vercel.
2. Keep the project root as the Vercel Root Directory. `vercel.json` pins the **Vite** framework, `npm ci` install command, `npm run build` build command, and `dist` output directory. The checked-in `package-lock.json` supplies exact dependency versions.
3. Deploy a preview, then verify `/`, `/cases`, a nested `/case/cipher/...` route, and `/case-builder` directly and after refresh. Confirm built assets load and the browser console is clear.
4. Promote/deploy to production only after the preview checks pass, then repeat the route and mobile checks against the generated hosted URL.

`vercel.json` contains the client-side SPA rewrite to `index.html`. The client needs no runtime environment variables, paid APIs, or backend services. This workspace has no linked Vercel project or deployment authorization, so no hosted deployment was performed.

## Verification status

- **Unit tests:** `npm test` — 47/47 pass across seven files.
- **Production build:** `npm run build` — TypeScript and Vite build pass. Main bundle: 416.63 kB (125.07 kB gzip); lazy graph chunk: 450.12 kB (142.37 kB gzip).
- **Browser suite:** `npm run test:e2e` — 25/25 pass using one Playwright worker to avoid resource timeouts. This includes all five case playthroughs, alternate clue routes and hidden-clue checks, matrix analysis, timeline filters and keyboard reordering, a valid noncanonical custom timeline, creator import/publish/export/playtest and confirmed entity deletion, persistence, verdict feedback, reduced-motion behavior, and six mobile profile/orientation flows.
- **Accessibility:** axe-core 4.14.0 reports zero WCAG 2.2 A/AA tagged violations across all nine route types and eight representative interactive states. Reduced motion is regression-tested, evidence discovery updates a polite status, and keyboard tests operate graph inspection and pin/release controls. Findings are recorded in `docs/verification/accessibility-audit.json`.
- **Browser zoom:** Native Edge zoom was visually checked at 100%, 125%, 150%, 175%, and 200% on all nine route types. The 175% navigation overflow was fixed and rechecked at 175% and 200%. See `docs/verification/browser-zoom-audit.md`.
- **Touch emulation:** Pixel 7, iPhone 13, and iPad (7th generation) profiles in portrait and landscape pass route reflow and core touch investigation flows. The emulations use Chromium, including for iOS/iPadOS profiles; they are not native Safari or physical devices. See `docs/verification/mobile-emulation.md`.
- **Graph verification:** Browser coverage exercises all five layouts, zoom, fit, reset, fullscreen, edge labels, search, both filters, mouse drag/pan/wheel, entity selection, pin/release, hypotheses, shortest and least-cost paths, connected components, notes, and PNG/JSON export. Touch zoom, node selection, and Pixel portrait touch pan pass. A mixed directed/undirected, verified/disputed/hypothesis screenshot is saved at `docs/screenshots/graph-directions-and-styles.png`.
- **Responsive sweep:** All nine route types pass the no-horizontal-overflow check at 320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900, and 1920×1080.
- **Production preview:** A separate Playwright run against `vite preview` passed 1/1, including direct loads and refreshes at `/`, a nested case route, and `/case-builder`. Standalone preview returned HTTP 200 for all nine routes and both built JS/CSS assets.
- **Error recovery:** An application-level React error boundary provides an accessible alert and a return-to-landing control; its fallback is covered by a unit test.
- **Dependency review:** Direct dependencies are pinned to exact package-lock versions; unused `framer-motion` and `recharts` were removed. `npm audit --offline` found zero known vulnerabilities in its cached data. Online audit requests could not reach `registry.npmjs.org`, so the cached result is not a current registry check.
- **Release limits:** No hosted deployment was performed. Automated axe results do not certify WCAG conformance; manual screen-reader output, physical-device behavior, and independent human fairness/playability remain open. No Vercel project link or deployment authorization is available here. See [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md), [docs/CASE_DESIGN.md](docs/CASE_DESIGN.md), and `docs/verification/`.

## Project handover documents

- [Project report](PROJECT_REPORT.md)
- [Viva guide: 30 questions and answers](VIVA_GUIDE.md)
- [Five-minute presentation script](PRESENTATION_SCRIPT.md)
- [Implementation checklist](IMPLEMENTATION_CHECKLIST.md)
- [Mathematics reference](docs/MATHEMATICS.md)
- [Case design and human playtest questionnaire](docs/CASE_DESIGN.md)

## Mathematical model

For a stable entity order, A[i,j] represents a relationship from entity i to entity j. Each link may explicitly be directed or undirected; otherwise it inherits the case's default direction. Undirected links mirror entries, while directed links preserve orientation, so a case may contain both. Binary mode collapses parallel links, while weighted mode sums authored relationship strengths. Aᵏ counts walks of exactly k edges, including walks that revisit an entity; it does not count only simple paths.

The engine also includes shortest paths, explicit-cost Dijkstra, reachability, weak and strong components, eigenvector centrality, Gaussian elimination, rank, inversion, determinants, linear-system classification, matrix comparison, and evidence-incidence matrices. Centrality and association describe structure; neither establishes guilt. See docs/MATHEMATICS.md.

## Case authoring and privacy

Built-in cases are in src/data/cases.ts. Player progress is stored locally under the Zustand persistence key; drafts, published custom cases, and playtest case data use separate local-storage registries. Browser storage is editable and is not a secure database. Bundled canonical solutions can be inspected by a determined player. Custom files are plain JSON and are never evaluated as code.

See IMPLEMENTATION_CHECKLIST.md for the requirement-by-requirement status, docs/ARCHITECTURE.md for data flow, docs/CASE_DESIGN.md for the five solution traces, and docs/DEMO_GUIDE.md for a five-minute engineering mathematics presentation.
