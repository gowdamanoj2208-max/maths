# CrimeMatrix — Five-Minute Presentation Script

**Audience:** first-year engineering mathematics students\
**Demonstration case:** *The Vanishing Cipher*\
**Preparation:** start `npm run dev`, open `/cases`, and have the case ready to demonstrate. The steps below describe the current application.

## 0:00–0:35 — Introduction

“CrimeMatrix is a fictional investigation game built to make graph and matrix ideas easier to connect to a practical question. Every character and event is invented. We will follow evidence, see how it changes a relationship network, and calculate what that network tells us. A calculation can organize leads, but it does not by itself prove who is responsible.”

Open *The Vanishing Cipher* from the case archive.

## 0:35–1:10 — Reveal evidence

“The first step is to examine a record, not assume a conclusion. When I inspect the badge access log, its details become visible and the evidence count changes. Some follow-up clues and cited relationships are gated until their source record is discovered.”

Examine the badge access record. Show its revealed details and the discovery status.

## 1:10–1:45 — Inspect the graph

“The investigation board shows entities as vertices and authored relationships as edges. This is the network supported by what we have discovered. I can select a person, inspect the dossier, and use the graph controls. A player hypothesis is kept separate from a verified case fact.”

Open the board, inspect Mara, and point out one visible sourced relationship. Briefly show a layout or path control.

## 1:45–2:40 — Calculate a matrix power

“The same visible network can be represented by an adjacency matrix. The entity order stays fixed so row and column indices have a clear meaning. `A[i,j]` records the relationship from entity `i` to entity `j`. An undirected edge mirrors across the diagonal; directed edges preserve their orientation.”

Open Matrix Intelligence and select `A²`.

“Matrix multiplication combines every possible intermediate vertex. Therefore, `A²[i,j]` counts walks of exactly two edges from `i` to `j`. In the simple chain P—Q—R, the entry from P to R is one because there is one two-edge walk through Q. A walk can revisit vertices, so it is not restricted to simple paths.”

Show an entry and its multiplication terms, then connect the result to the case challenge. Mention that the challenge is computed from the evidence-visible graph.

## 2:40–3:20 — Connect calculation to the graph

“A matrix value is easier to interpret when we can inspect the corresponding relationships. The board can highlight a route, while the matrix remains a compact calculation view. We also have shortest paths, reachability, components, rank, and centrality. Centrality describes position in the network; it is not evidence of guilt.”

Return to the board and show a path or selected entity. Avoid interpreting structural prominence as proof.

## 3:20–4:00 — Interrogate and reconstruct

“Interviews respond to what the player has actually found. I can present an examined record to a character, and that response may unlock a clue or relationship. The timeline lets us order evidence-backed events. Some authored cases allow a partial order, so multiple arrangements can satisfy the constraints.”

Open Interrogation to show a gated question, then open Timeline and move one event using its controls.

## 4:00–4:40 — Submit a supported verdict

“The final answer is scored across the conclusion, cited evidence, timeline constraints, and the mathematics task. In this case, the calculation contributes one part of the score; it does not replace the evidence. The narrative reconstruction is saved, but the application does not automatically grade its prose.”

Open Final Verdict and point out the four score categories. If time permits, show the authored answer and the cited records without replaying the entire case.

## 4:40–5:00 — Close

“CrimeMatrix links a changing evidence network to matrix and graph calculations. Its value is in asking what the data represents and what conclusion the evidence supports. The five cases and custom creator are available locally in the browser. Independent human fairness testing and physical-device verification remain project-owner tasks.”
