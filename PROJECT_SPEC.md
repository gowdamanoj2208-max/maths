# CrimeMatrix project specification

## Product

CrimeMatrix — The Mathematics of Mystery is a fictional single-player detective game that teaches graph and matrix methods through evidence discovery. Players examine case records, inspect a changing relationship network, question characters, order events, and submit a supported verdict. All people, accounts, locations, institutions, and incidents are fictional.

## Routes

- / — landing and entry point
- /cases — case archive
- /case/:caseId/board — graph, dossier, notes, hypotheses, and export
- /case/:caseId/evidence — evidence examination and clue discovery
- /case/:caseId/matrix — Matrix Intelligence
- /case/:caseId/timeline — event ordering and filters
- /case/:caseId/interrogation — fictional interviews and evidence presentation
- /case/:caseId/verdict — scored conclusion and case reconstruction
- /case-builder — custom case editor and playtest entry

## Data and investigation rules

Canonical fictional data is in src/data/cases.ts. Stable entity and relationship IDs connect citations, unlock rules, graph state, and math tasks. The player store persists each case separately. Evidence names/details are masked until examination; evidence nodes, evidence-cited edges, challenge availability, and cited timeline prose/person/location metadata depend on discovery. Player hypotheses remain separate from case facts and do not contribute to canonical math or score.

Custom case JSON is untrusted data, never evaluated as code. The editor validates IDs, required fields, references, weights/costs, evidence types, unlock reachability and cycles, event times and ordering, dialogue references, challenges, and solution fields. Validation is structural and cannot certify narrative fairness.

## Mathematical behavior

For a stable ordering, adjacency A[i,j] represents a relationship from entity i to entity j. Each relationship may inherit the case's direction default or explicitly override it as directed or undirected. Undirected relationships mirror entries; directed relationships preserve orientation, including in mixed graphs. Binary mode collapses parallel links; weighted mode adds nonnegative authored strengths. Powers A⁰–A⁸ use exact-length walk semantics. Explicit traversal costs power Dijkstra; evidence strength is not silently treated as distance.

The engine includes multiplication, powers, transpose, degree and strength, BFS shortest path, Dijkstra, reachability, weak and strong components, rank/RREF, inverse, determinant, linear-system classification, eigenvector centrality with eigenvalue/residual, evidence-incidence, and aligned matrix difference. Centrality and association are not proof of guilt. See docs/MATHEMATICS.md.

## Verdict

The intended score is 30 points for the correct conclusion, 30 for selected supported evidence, 20 for authored timeline constraints, and 20 for the case-specific computed challenge. Repeated submissions replace the saved score. The narrative reconstruction is saved but not semantically evaluated.

## UX, privacy, and deployment

Use the restrained dark charcoal, amber, teal, and muted crimson palette; readable editorial text; responsive controls; visible focus; and reduced-motion support. Local storage is a convenience, not a secure database. Bundled solutions are inspectable. No paid API or backend is required. Vercel is configured to rewrite client routes to the SPA entry point; production-preview refresh behavior is verified locally, while hosted deployment remains unverified.

## Current verification and limits

The final release check reports 47/47 unit tests, a successful TypeScript/Vite production build, and 25/25 Playwright tests. axe-core reports zero WCAG 2.2 A/AA tagged violations across all nine route types and representative interactive states. Browser checks cover all five authored case journeys and alternate witness routes, hidden-clue gating across graph/matrix/dialogue, mixed per-edge direction, graph operations and exports, six mobile device-profile orientations, evidence-gated timeline filters, a valid noncanonical custom timeline, creator entity-deletion confirmation, and no horizontal overflow at eight viewport sizes. Native Edge zoom was visually checked at 100%, 125%, 150%, 175%, and 200%. A separate production-preview test verifies direct loads and refreshes at the root, a nested case, and the creator.

These are automated browser checks, not independent human playtests, physical-device testing, or a complete WCAG conformance assessment. Spoken screen-reader output and hosted deployment remain unverified. `npm audit --offline` found zero vulnerabilities in cached advisory data; live registry data could not be reached in this environment. No public deployment was performed. See IMPLEMENTATION_CHECKLIST.md and `docs/verification/` for the detailed coverage and limitations.
