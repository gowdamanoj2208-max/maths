# Five-minute engineering mathematics demonstration

This brisk walkthrough uses *The Vanishing Cipher*, a fictional case. It demonstrates the regular investigation flow; it is not a report of a human playtest. Leave additional time if the audience wants to explore each record.

## Ten-step walkthrough

1. **Introduce the mystery (0:00–0:20).** Open the case archive, choose *The Vanishing Cipher*, and frame the question: who removed the cipher case, and which records support that conclusion?
2. **Discover a clue (0:20–0:50).** In Evidence Review, examine the badge access log. Point out that details become available through examination and that the log places Mara's badge at the archive at 22:14.
3. **Inspect the investigation network (0:50–1:15).** Open the board, select Mara, and inspect the relationships currently supported by discovered evidence. Show search or a relationship filter, and distinguish sourced edges from player hypotheses.
4. **Generate the adjacency matrix (1:15–1:40).** Open Matrix Intelligence and show the matrix generated from the visible network. Explain the stable entity order and the binary versus weighted view.
5. **Calculate a matrix power (1:40–2:15).** Select A². Explain that A²[i,j] counts walks of exactly two edges in the current graph. Use the challenge's Mara-to-Archive entry to demonstrate the multiplication terms and submit the computed numerical answer with the available progressive hints if needed.
6. **Reveal an indirect connection (2:15–2:40).** Inspect the relevant matrix entry and use graph path highlighting to show the visible route behind the result. Emphasize that an indirect connection describes a route in the evidence-visible network; by itself it does not establish guilt.
7. **Unlock an evidence-based interview branch (2:40–3:20).** In Interrogation, select a character, present the examined record to that person, then ask the question marked available. Show how a newly discovered record or relationship can open a later question.
8. **Examine a contradiction (3:20–3:50).** Present the seal fiber during the gated culprit clarification after its evidence and relationship prerequisites are met. Review the transcript's cited records and the specific earlier account they challenge.
9. **Reconstruct the timeline (3:50–4:25).** Open the timeline, inspect the evidence-cited events, and order them to satisfy the authored before/after constraints. Mention that valid constraints can define a partial order rather than one required total sequence.
10. **Submit the verdict (4:25–5:00).** Choose the supported conclusion, cite the records, submit the timeline, and enter the computed challenge answer. Review the score breakdown: conclusion, evidence, timeline, and mathematics.

## Human playtesting checklist

Run this checklist with real participants, separately for each of the five cases. Do not explain the solution before play. Offer the game's hints only when participants choose to request them. Record observations and quotations with consent; this checklist itself is not evidence that testing has taken place.

| Area | Ask or observe | Record |
| --- | --- | --- |
| Fairness | Could the participant explain the solution from clues they actually found? Which essential clue, if any, felt hidden or arbitrary? | Clue citations and any unsupported inference |
| Innocent characters | Could they rule out other plausible suspects using evidence rather than network centrality or a single coincidence? | Evidence used to eliminate each alternative |
| Alternate route | Did they discover the alternate witness route without being told it existed? Could they continue after missing the primary clue? | Route used, stalls, and recovery behavior |
| Difficulty | Was the challenge too easy, too hard, or appropriately demanding? At what point did progress stop? | Time to first clue, math answer, and verdict; hint requests |
| Mathematical clarity | Could they describe what the matrix entry or graph statistic means and what it does not prove? | Their explanation in their own words |
| Interview clarity | Were new, available, locked, and completed questions understandable? Did presenting evidence to the right person make sense? | Misread controls or unexplained lock reasons |
| Timeline | Did event ordering feel supported, and were multiple valid orders accepted where intended? | Constraint confusion or apparently valid rejected order |
| Enjoyment | Which moment was engaging, tedious, or confusing? Would they choose another case? | Rating from 1–5 and the reason |
| Accessibility and mobile | Could they complete essential tasks using their preferred input and viewport? | Device, input method, barriers, and workarounds |

After each session, ask the participant to summarize the case without help, name the strongest and weakest clue, and describe one change that would make the investigation fairer or more enjoyable. Review repeated stalls across participants before changing canonical case facts.

## Current verification note

The current pass reports 47/47 unit tests, a successful production build, and 25/25 Playwright tests. The axe suite reports zero WCAG 2.2 A/AA tagged violations across nine route types and representative states. Browser checks cover five case journeys, alternate witness paths, mixed-direction graph controls and arrow styles, matrix analysis, save persistence, a valid noncanonical timeline, creator deletion confirmation, six mobile profile/orientation flows, and eight responsive viewport sizes. Native Edge browser zoom was visually checked at 100%, 125%, 150%, 175%, and 200%. A separate production-preview test passes direct-route and refresh checks. This guide is not a human playtest; independent fairness sessions, screen-reader speech review, physical-device checks, and full accessibility conformance assessment remain outstanding. No hosted deployment has been made. See `docs/verification/` for detailed methods.
