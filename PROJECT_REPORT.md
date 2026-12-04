# CrimeMatrix — Project Report

## Abstract

CrimeMatrix is a client-side fictional investigation game that teaches graph theory and matrix methods through evidence discovery. Players work through five mysteries by examining records, updating an evidence-visible relationship graph, using matrix and graph calculations, questioning characters, ordering events, and submitting a supported verdict. This report describes the implemented application, mathematical methods, test results, and the limits of the available verification. No human fairness study, physical-device test, manual spoken screen-reader test, or hosted deployment is claimed.

## 1. Introduction

Matrix and graph concepts are often introduced with small abstract networks. CrimeMatrix places those concepts in a consistent fictional setting so learners can observe how newly discovered evidence changes a network and its calculations. The application is designed for individual, browser-based exploration and requires no game server or paid API.

All people, accounts, locations, facilities, institutions, and incidents in the cases are invented. The game is educational and does not analyze real people or determine real-world culpability.

## 2. Problem statement

Students may understand a formula in isolation yet find it difficult to connect an adjacency matrix, a path, a walk count, or a centrality score with the relationships those values represent. A fixed worksheet also cannot demonstrate how an answer changes when evidence is discovered or how an inference should be limited by its sources.

## 3. Objectives

- Present graph and matrix calculations in a coherent fictional case investigation.
- Make discoveries update the graph, matrices, available interview branches, and timeline evidence.
- Support directed, undirected, weighted, and mixed-direction relationships.
- Provide calculation explanations and progressively revealed task hints.
- Let players form a final answer supported by evidence and an event order.
- Offer a custom-case editor with structural validation and isolated playtesting.
- Keep the application usable as a static client-side website.

## 4. Proposed system and methodology

The application uses authored case data and stable entity, relationship, event, and clue identifiers. Evidence examination adds IDs to the player's case-scoped progress. Views derive the currently visible graph from the canonical data, discovered evidence, and explicitly revealed relationships. The matrix panels and authored challenges use that same visible graph. Interviews unlock from evidence, prior answers, relationship reveals, and completed mathematics tasks.

The development approach is data-driven: case content is separated from calculation engines, custom imports are structurally validated, state is persisted independently by case, and automated unit and browser tests exercise calculations and player journeys. Scripted journeys establish that the authored solutions are reachable through the implemented routes; they do not establish that an independent first-time player will find every case fair.

## 5. System implementation and architecture

The application uses React 19, TypeScript, Vite 8, React Router 7, Cytoscape.js, and Zustand. Vite builds a static site to `dist`; `vercel.json` specifies the Vite framework, `npm ci`, `npm run build`, the `dist` output, and an SPA rewrite to `index.html`.

Main code areas:

- `src/data/cases.ts`: five canonical cases and their authored evidence, relationships, interviews, events, solutions, and math challenges.
- `src/engine/math.ts`: reusable matrix and graph calculations.
- `src/engine/challenges.ts`: case challenge evaluation against the active graph.
- `src/engine/dialogue.ts`: interview availability and prerequisite logic.
- `src/engine/caseValidation.ts`: custom case structure, reference, reachability, and cycle checks.
- `src/stores/game.ts`: per-case progress persistence, migrations, and recovery handling.
- `src/App.tsx`: route views, creator, investigation flow, scoring, and derived visible graph state.
- `src/components/InvestigationGraph.tsx`: Cytoscape graph rendering and controls.
- `src/components/ErrorBoundary.tsx`: accessible application fallback for render failures.

## 6. Mathematical foundations

### 6.1 Adjacency matrices and multiplication

For a stable entity order, `A[i,j]` represents a relationship from entity `i` to entity `j`. Each edge may inherit the case's direction default or override it as directed or undirected. An undirected edge mirrors its matrix entries. Binary mode maps an existing edge to one and collapses parallel edges; weighted mode sums nonnegative authored relationship strengths. A self-loop contributes to a diagonal entry.

Matrix multiplication is `C[i,j] = Σk A[i,k]B[k,j]`. For the simple undirected chain `P—Q—R`:

```text
A     = [0 1 0]       A² = [1 0 1]
        [1 0 1]            [0 2 0]
        [0 1 0]            [1 0 1]
```

The value `A²[P,R] = 1` counts one exact two-edge walk from `P` to `R`. A walk can revisit a vertex; it is not necessarily a simple path. `A⁰` is the identity matrix. Powers through `A⁸` use exponentiation by squaring and are calculated from the visible graph.

### 6.2 Graph algorithms

- Breadth-first search returns a minimum-edge path.
- Dijkstra's algorithm uses explicit finite, nonnegative traversal costs. Relationship strength is stored separately and is not treated as distance.
- Reachability uses Boolean transitive closure; the caller controls zero-length self-reachability.
- Weak components ignore edge orientation; strong components honor directed reachability.
- Degree and strength metrics distinguish edge counts from summed weights and report directed in/out measures when needed.
- Eigenvector centrality uses power iteration on `A + I`, reports an eigenvalue estimate, iteration/convergence information, normalized scores, and residual norm. Adding identity helps avoid period-two oscillation for bipartite graphs; a centrality score is not proof of guilt.

### 6.3 Linear algebra and evidence matrices

The engine implements transpose, matrix difference aligned by entity order, rank, reduced row-echelon form, Gaussian elimination with partial pivoting and tolerance, Gauss–Jordan inverse, pivoted determinant, and unique/underdetermined/inconsistent linear-system classification. Evidence-incidence matrices represent authored evidence-to-suspect links; signed mode can use `−1` for an authored contradiction. Challenges can use walk counts, shortest paths, direct links, rank, centrality rank, matrix difference, and component counts.

## 7. Available fictional mysteries

| Case | Mathematics task |
| --- | --- |
| The Vanishing Cipher | Count two-edge walks from Mara to the North Archive. |
| The Midnight Gallery | Find the shortest verified relationship path from Theo to the Portrait Room. |
| The Phantom Transaction | Check the directed direct link from Luca to the signed batch header. |
| The Silent Laboratory | Calculate the evidence-visible adjacency matrix rank. |
| The Blackout Protocol | Count weakly connected components in the current network. |

Each case includes an authored evidence set, cast, timeline, alternative account, and a supported conclusion. The source-level reasoning and alternate clue routes are recorded in `docs/CASE_DESIGN.md`.

## 8. Player experience and scoring

The nine route types are landing, archive, investigation board, evidence review, Matrix Intelligence, timeline, interrogation, verdict, and custom case creator. Graph controls include multiple layouts, filters, search, selection, zoom, pan, path highlighting, hypotheses, and export. Interviews distinguish locked, available, new, and completed questions. The timeline supports reordering and authored before/after constraints. Save data is case-scoped in browser local storage.

Verdict scoring allocates 30 points to the correct conclusion, 30 to selected supported evidence, 20 to authored timeline constraints, and 20 to the case math challenge. The player's freeform narrative reconstruction is saved but is not semantically graded. Repeated submissions replace the stored score.

## 9. Testing and results

The final technical verification reports:

- **Unit tests:** `npm test` — 47 passed across seven files.
- **Browser tests:** `npm run test:e2e` — 25 passed using one worker. The suite covers five complete 100/100 case journeys, alternate witness paths, hidden-clue gating, graph and matrix workflows, creator import/publish/export/playtest and deletion confirmation, a valid noncanonical custom timeline, persistence, accessibility interactions, responsive layouts, and six Chromium mobile emulations.
- **Build:** `npm run build` passed; main bundle 416.63 kB (125.07 kB gzip), graph chunk 450.12 kB (142.37 kB gzip).
- **Production preview:** direct route and refresh test passed 1/1. All nine application route types, the favicon, and built JS/CSS returned HTTP 200 from local preview.
- **Automated accessibility:** axe reported zero WCAG 2.2 A/AA tagged violations across nine routes and eight representative interactive states. This is not a complete conformance assessment.
- **Responsive and zoom:** eight CSS viewport sizes passed horizontal overflow checks; native Edge zoom was visually inspected at 100%, 125%, 150%, 175%, and 200% across all nine route types. A 320 × 568 CSS viewport passed reflow.
- **Dependency audit:** offline audit found zero vulnerabilities in cached advisory data. Live registry data was unavailable in this environment.

The default parallel Playwright run exceeded the 120-second case journey timeout while other CPU-heavy checks were running. The `npm run test:e2e` script is configured to one worker, and the complete suite passed without reducing its assertions.

## 10. Advantages

- Evidence discovery has visible effects on a shared graph-and-matrix model.
- Learners can inspect intermediate values and ask what a calculation means.
- Directed, undirected, weighted, and mixed-direction relationships are represented.
- The case creator supports local authoring and isolated playtests.
- The client-side app requires no application server, paid service, or external database.
- Automated unit, end-to-end, accessibility, responsive, and production-preview checks are available.

## 11. Limitations

- Human fairness and enjoyment playtesting has not occurred; scripted solvability is not a substitute.
- Physical Android/iPhone/tablet behavior and native iOS Safari have not been tested.
- Spoken screen-reader output has not been manually reviewed. Automated axe findings do not prove full WCAG conformance.
- The authored dialogue is intentionally compact; secondary characters do not have deep trees.
- Local browser storage can be edited, and canonical solutions are bundled with the client. The game is not a secure competition.
- Hosted deployment and a live Vercel URL have not been verified.
- Offline audit data is cached and does not replace a current online registry audit.

## 12. Future scope

The next useful work is external verification: independent player sessions, physical-device checks, spoken screen-reader review, and a Vercel preview/hosted smoke test after the project owner connects an authorized repository and account. These are handover tasks, not claimed implementation.

## 13. Conclusion

CrimeMatrix provides a playable, data-driven setting for exploring matrices and graphs through fictional evidence. Its calculation engine, case progression, custom creator, persistence, documentation, and release checks are implemented. Automated technical checks pass. Final fairness, physical-device, manual screen-reader, and hosted deployment verification remains with the project owner where the required people, devices, or account access are needed.
