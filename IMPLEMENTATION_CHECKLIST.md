# CrimeMatrix implementation status

Status definitions: **Verified working** means an automated check or manual browser action passed in this workspace. **Implemented but unverified** means code exists but the relevant check has not passed. **Blocked by environment**, **Requires human evaluation**, **Requires physical-device verification**, and **Requires deployment authorization** identify work that could not be verified here. Verification below separates automated coverage from external evaluation.

## Release verification snapshot

- **Unit tests:** `npm test` — 47/47 pass across seven files.
- **Production build:** `npm run build` — TypeScript and Vite build pass. Main bundle: 416.63 kB (125.07 kB gzip); lazy graph bundle: 450.12 kB (142.37 kB gzip). Both are below Vite's 500 kB advisory threshold.
- **Browser suite:** `npm run test:e2e` — 25/25 pass using one Playwright worker to avoid resource timeouts. It includes five complete 100/100 case journeys, alternate witness routes, hidden-clue checks, matrix analysis, evidence-gated timeline filters and keyboard controls, creator import/publish/export/playtest and confirmed entity deletion, a valid noncanonical custom timeline, graph controls, persistence, reduced motion, six mobile touch profiles, verdict feedback, and responsive checks.
- **Accessibility:** axe-core 4.14.0 — zero WCAG 2.2 A/AA tagged violations over nine route types plus eight representative interactive states (evidence examined, matrix selection, timeline reorder, interview feedback, verdict feedback, imported and invalid creator data, and expanded graph alternatives). The detailed route/state manifest and findings are in `docs/verification/accessibility-audit.json`.
- **Graph screenshot:** mixed directed/undirected and verified/disputed/hypothesis state captured at `docs/screenshots/graph-directions-and-styles.png` and visually inspected.
- **Accessibility:** the evidence count is announced in a polite live status; reduced-motion behavior is covered by a dedicated browser regression. axe and browser checks do not replace manual assistive-technology evaluation.
- **Native browser zoom:** Edge zoom was visually checked at 100%, 125%, 150%, 175%, and 200% on all nine route types. The 175% navigation overflow was fixed; 175% and 200% were repeated after the fix. See `docs/verification/browser-zoom-audit.md`.
- **Touch emulation:** Pixel 7, iPhone 13, and iPad (7th generation) portrait and landscape Chromium profiles verify all nine route types, navigation, graph zoom and selection, evidence, matrix touch scrolling when needed, timeline reorder, interview, computed challenge, verdict, and creator editing. A touch drag pans the graph in Pixel portrait. These are not physical devices or native iOS Safari; see `docs/verification/mobile-emulation.md`.
- **Production preview:** the separate built-artifact Playwright run — 1/1 passing. Root, nested case, and creator URLs load directly and after refresh. Standalone `npm run preview` returned HTTP 200 for all nine routes and both built JS/CSS assets.
- **Responsive sweep:** all nine route types pass the horizontal-overflow check at 320×568, 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900, and 1920×1080.

## Product, routes, and accessibility

- [Verified working] React, TypeScript, Vite, and React Router production build; all nine route types render in browser checks.
- [Verified working] No page-level horizontal overflow at the eight listed viewport sizes and six emulated mobile profiles. These are browser checks, not physical-device certification.
- [Verified working] Keyboard tab navigation reaches Matrix Intelligence and displays a visible focus outline.
- [Verified working] Focused timeline reorder controls respond to Enter; all nine route types are directly loaded in browser checks.
- [Verified working] The application-level React error boundary renders an accessible alert and a return-to-landing control; its fallback is covered by a unit test.
- [Verified working] No app-owned modal dialog is used; destructive confirmations use the browser's native confirmation UI.
- [Verified working] axe-core reports zero WCAG 2.2 A/AA tagged violations across nine route types and representative dynamic states. The graph has a keyboard-operable entity/relationship disclosure with inspect and pin/release actions. Touch emulation checks the sampled controls at 44px minimum height.
- [Verified working] Reduced-motion preference collapses animation and transition duration and disables smooth scrolling in the browser regression. Native Edge zoom and 320px reflow checks pass; see the zoom audit.
- [Requires human evaluation] Manual screen-reader speech and full WCAG conformance have not been evaluated. `Narrator.exe` is installed but no screen reader is running, and this environment has no usable audio output/capture for a manual speech review. Automated axe and accessibility-tree checks remain evidence only, not a conformance claim.
- [Verified working] The restrained dark editorial styling and evidence-document presentation are implemented. Case illustration is text/CSS based; no separate cinematic artwork is part of this release scope.

## Investigation graph

- [Verified working] Playwright exercises all five layouts, zoom, fit, reset, fullscreen, label toggles, PNG and JSON export, search and type/relationship filters, node selection, keyboard pin/release, mouse drag, pan and wheel zoom, hypotheses, path tools, connected-component highlighting, and notes. Matrix selection also highlights entities on the board.
- [Verified working] Graph edges preserve per-relationship direction overrides in imported/persisted case data; unit coverage checks mixed-direction adjacency and path behavior.
- [Verified working] The browser test checks mixed directed/undirected labels and captures a screenshot showing directed arrows, undirected edges, verified edges, disputed edges, and a player hypothesis.
- [Verified working] Five case journeys and evidence-gated alternate routes exercise discovered graph state; player hypotheses remain separate from canonical graph math and scoring.
- [Verified working] The release test confirms an unexamined follow-up clue is absent from graph, matrix, and dialogue; its evidence-gated interview response then makes it visible in the evidence list, graph, and matrix.
- [Verified working] The graph canvas supports pointer and touch interactions; the keyboard-accessible entity/relationship disclosure supports inspect and pin/release. Full screen-reader evaluation of the graph remains human work.

## Evidence, interviews, and case content

- [Verified working] Five authored mysteries pass structural validation. Automated Playwright journeys complete each case with a supported 100/100 verdict.
- [Verified working] All 25 built-in suspects and witnesses have a distinct opening and evidence-gated follow-up. A second witness route is browser-tested for each case; an unrelated record does not unlock a subject-specific follow-up.
- [Verified working] Compound-evidence culprit clarification, revealed relationship prerequisites, math-gated reflection, and idempotent clue rewards have structural and browser coverage.
- [Verified working] All 25 built-in suspects and witnesses have opening and evidence-gated follow-up dialogue. Dialogue depth is intentionally compact; deep conversation trees are outside this release scope.
- [Verified working] A source level logical review cross-checks each solution's three cited records, chronology, competing account, and alternate witness clue. Five scripted playthroughs reach the canonical verdict with 100/100; see docs/CASE_DESIGN.md.
- [Requires human evaluation] Independent fairness, alternate-solution, and first-time player review remain outstanding. Structural reachability and successful scripted playthroughs do not establish that independent players can solve the cases fairly.

## Mathematics and Matrix Intelligence

- [Verified working] 18 math-engine tests cover adjacency, mixed and global direction, powers, weights, degree, paths, components, reachability, centrality convergence/residual, elimination, inverse, rank, determinant, systems, incidence, differences, and invalid inputs.
- [Verified working] Seven challenge tests cover authored walk, shortest path, direct link, component count, rank, centrality rank, matrix difference, unlock rules, and mixed-direction path evaluation.
- [Verified working] Eight custom-case validation tests cover required fields, references, reachability/cycles, event constraints, and valid/invalid direction values.
- [Verified working] Browser checks select matrix entries, change matrix powers, export CSV, and confirm challenge scoring and graph highlighting.
- [Verified working] Matrix browser coverage exercises binary/weighted and direction modes, A⁰/A²/A³, entry inspection, degree/centrality and structural statistics, incidence, rank/reachability, linear-system classification, inverse/RREF, before/after evidence delta, CSV export, and graph synchronization. The engine's 18 unit tests cover its numerical algorithms.
- [Verified working] Centrality is calculated from the current evidence-visible matrix, with convergence/residual reporting and explicit copy that it is not proof of guilt. Reducible directed networks can still have ambiguous rankings, as documented in `docs/MATHEMATICS.md`.

## Timeline and verdict

- [Verified working] Browser journeys cover evidence-gated event detail, saved ordering, authored constraints, and partial-order verdict scoring.
- [Verified working] Verdict scoring allocates 30 points to conclusion, 30 to selected supported evidence, 20 to authored timeline constraints, and 20 to the computed case challenge. Wrong answers receive feedback, and corrected submissions replace the saved score.
- [Verified working] Person/location timeline filters, evidence-gated event metadata, disputed-event presentation, and keyboard reorder are browser-tested.
- [Verified working] All five canonical built-in timelines pass end-to-end. A custom case also passes with a valid noncanonical order under an authored before/after constraint; cycle validation rejects impossible custom constraints. Individual valid permutations are not exhaustively enumerated.
- [Verified working] Authored contradictions are surfaced in interviews and event status; a general-purpose contradiction engine is not part of the five authored cases.
- [Verified working] Freeform narrative reconstruction is saved; semantic scoring is intentionally outside this release.

## Custom Case Creator

- [Verified working] The creator imports, validates, edits, publishes, exports, and playtests a custom case. Browser checks cover mixed directed/undirected relationship overrides, interview prerequisites, and isolated playtest evidence.
- [Verified working] The creator adds an entity and event, saves/loads a draft, and returns from an isolated playtest at a 390×844 viewport without horizontal overflow.
- [Verified working] Validation tests cover complete cases, duplicate IDs, broken references, unreachable evidence, circular unlock dependencies, timeline cycles, and direction flags.
- [Verified working] Entity removal shows dependent relationship, interview, event, unlock, solution, and challenge counts; browser checks confirm cancellation preserves the entity and acceptance removes it.
- [Verified working] Creator workflow coverage includes title/briefing edits, entity/event creation, relationship direction, dialogue prerequisites, import, validation, publish, export, and isolated playtest. Individual editor text fields are not each enumerated in a separate test.
- [Requires human evaluation] Structural validation cannot establish that an authored case is fair or narratively solvable.

## Persistence, deployment, and environment

- [Verified working] Store tests cover per-case progress, migrations, corrupted-save backup, sanitization, and challenge state; browser checks confirm evidence, interview, timeline, and verdict state survive refresh.
- [Verified working] `vercel.json` pins the Vite framework, `npm ci` install, `npm run build`, `dist` output, and a SPA rewrite to `/index.html`. Vite builds to `dist`; built JS/CSS, favicon, and all nine paths return HTTP 200 from local preview, and root/nested/creator refreshes pass the production-preview browser test.
- [Verified working] `index.html` supplies the CrimeMatrix page title, description, and theme color; the brand-matched `public/favicon.svg` returns successfully from the production preview.
- [Verified working] `.gitignore` excludes dependencies, build output, test artifacts, local environment files, Vercel metadata, and TypeScript build information. README includes the available graph screenshot, feature summary, mathematical foundations, local commands, and Vercel instructions.
- [Verified working] A strict TypeScript unused-symbol check passes after removing six unused imports/locals. Source scans found no exposed credential patterns, `console.log`/`console.debug`, or `debugger` statements in application code. Error-boundary diagnostics and the axe test's findings summary are intentional.
- [Verified working] Direct dependencies are pinned to exact versions matching `package-lock.json`. No runtime API key or environment variable is referenced by the client application; imports are parsed and structurally validated as JSON data, with no `eval`, `Function`, or HTML injection sink in app source.
- [Blocked by environment] `npm audit --offline` found zero known vulnerabilities in cached advisory data. Online requests to `registry.npmjs.org` failed because DNS/network access is blocked, so a current registry advisory check is unavailable.
- [Verified working] Direct dependencies are exact lockfile versions; unused `framer-motion` and `recharts` were removed from the manifest and lockfile.
- [Blocked by environment] `npm ci` previously could not replace a sandbox-managed `node_modules/.bin` reparse point (`EPERM`); the existing installed dependencies remain functional. It was not repeated.
- [Blocked by environment] The workspace was provisioned without repository history or an upstream remote. A local release commit is prepared, but the connected GitHub search returned no matching repository with push access, so it cannot be published from this workspace.
- [Requires deployment authorization] There is no `.vercel` project link, accessible Vercel account connection, or explicit deployment authorization in this workspace. No hosted URL or cloud result is claimed. Configure Vercel Framework Preset **Vite**, build command `npm run build`, output directory `dist`, and retain `vercel.json` rewrites when importing the project.

## Remaining human work

- [Requires human evaluation] Run independent fairness and enjoyment sessions for all five mysteries using the questionnaire in `docs/CASE_DESIGN.md`; record stalls, alternate deductions, hint use, and unsupported assumptions.
- [Requires human evaluation] Manually review with Narrator, NVDA, or VoiceOver on a system where spoken output can be heard. Narrator is installed here, but its spoken output was not available to this verification session.
- [Requires physical-device verification] Repeat the checklist in `docs/verification/mobile-emulation.md` on real Android, iPhone, and tablet hardware, including iOS/iPadOS Safari.
- [Requires deployment authorization] Connect/import the project in Vercel, deploy, and verify the generated hosted URL, browser console, and network requests. Local preview does not certify a hosted release.
