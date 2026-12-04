# Case design and solution traces

Every person, account, location, institution, and incident below is fictional. The five cases have distinct casts, evidence sets, chronology, motives, solutions, and math tasks. A graph connection is a lead, not a probability of guilt.

| Case | Mathematical investigation task | Solution supported by |
|---|---|---|
| The Vanishing Cipher | Count walks of exactly two relationships from Mara to the North Archive after the badge record is examined. | Badge access record, camera override note, and fiber on the cipher case seal. |
| The Midnight Gallery | Find the minimum number of verified relationship edges from Theo to the Portrait Room. | West-passage key swipe, omitted route sketch, and matching frame pigment. |
| The Phantom Transaction | Determine whether the directed graph contains a direct edge from Luca to the signed batch header. | Signed batch header, directed ledger trail, and reconciliation token. |
| The Silent Laboratory | Calculate the rank of the evidence-visible adjacency matrix. | Palm-reader buffer, calibration record, and seal fragment. The blurred camera record is inconclusive. |
| The Blackout Protocol | Count weakly connected components in the current network. | Signed maintenance token, reversed recovery timestamps, and cartridge latch mark. |

The culprit is an authored answer backed by multiple records. Each mystery also includes alternative accounts and evidence intended to rule them out. The task result and structural prominence do not independently prove responsibility.

## Interview and clue progression

All suspects and witnesses have an initial authored statement and a unique follow-up. Examining access record e1 makes a subject's follow-up available, but the player must present e1 to that specific person before their response unlocks. The witness can also reveal the same gated clue through a second route by presenting record e2 after their opening statement. These routes are case-specific:

| Case | Primary route | Alternate witness route |
|---|---|---|
| The Vanishing Cipher | Present the badge log to Mara; her account reveals the camera note. | Present the loading-court receipt to Tess; she points to the same camera window. |
| The Midnight Gallery | Present the west-door swipe to Theo; his account reveals the route sketch. | Present the public hall register to Etta; she directs the player to compare the omitted passage with the swipe. |
| The Phantom Transaction | Present the signed batch header to Luca; his account reveals the directed ledger trail. | Present the approval queue to Pax; he distinguishes approval from the source instruction. |
| The Silent Laboratory | Present the palm-reader buffer to Nera; her account reveals the calibration sheet. | Present the damaged frame to Ada; she directs the player to compare the buffer with calibration. |
| The Blackout Protocol | Present the maintenance token trace to Ezra; his account reveals the recovery report. | Present the switchgear telemetry to Sol; he identifies the earlier relay command as a separate event. |

The culprit's second-stage clarification requires two records, the prior response, and a revealed relationship. A final reflection is available after the mathematical challenge is answered correctly; it explicitly distinguishes network structure from proof of guilt. Clue and transcript rewards are idempotent, and contradictions cite evidence rather than demeanor.

The authored dialogue currently gives each built-in character an opening and a primary evidence-gated response. One witness per case has an alternate clue route; the culprit also has a compound-evidence clarification and a post-challenge reflection. Secondary characters generally have two exchanges, so the full cast does not yet have long branching trees. Human playtesting is still needed to assess ambiguity, clue timing, red herrings, and whether each solution feels fair.

## Structural checks

The validator checks IDs, fields, entity and evidence references, explicit relationship costs, interview coverage, event time and ordering constraints, clue reachability and cycles, challenge references, solution suspect, supporting evidence, motive, and reconstruction text. Passing those checks demonstrates data integrity, not narrative solvability.

## Source level solvability review

I reviewed the five canonical solution explanations, their three cited evidence IDs, chronology, principal alternative account, and alternate witness route against the case data and interface unlock rules. All five scripted browser journeys complete with the authored solution, selected supporting records, timeline, and challenge for 100/100. The alternate route check also reaches the gated clue in every case, and a separate test confirms unrelated evidence does not unlock a subject specific response.

| Case | Logical support checked | Remaining fairness question for players |
|---|---|---|
| The Vanishing Cipher | Mara’s badge record, the camera override note, and the fiber trace converge on access, opportunity, and physical contact. Ilan’s receipt and the security shift record support competing time windows; Tess provides the alternate route to the camera clue. | Does the evidence make it clear why a badge record and trace together outweigh a possible shared credential or transfer? |
| The Midnight Gallery | Theo’s west passage swipe, the omitted door on his route sketch, and matching frame pigment support route, contradiction, and contact. The public hall and usher records constrain the other accounts; Etta’s route reaches the same sketch clue. | Can players distinguish the shortest route task from proof of who removed the portrait? |
| The Phantom Transaction | Luca’s signed source header, the directed ledger trail to his dormant vendor account, and the reconciliation token identify initiation rather than mere approval. Mina’s scheduled approval is explicitly separated from the source instruction; Pax’s route clarifies that distinction. | Is the initiator versus approver distinction clear without treating centrality or account proximity as guilt? |
| The Silent Laboratory | Nera’s palm buffer, her calibration record, and the seal fragment provide an access trace and two corroborating records. The camera is explicitly inconclusive; Ada’s alternate route directs players to compare the buffer and calibration sheet. | Can players tell which records are independent and avoid treating the matrix rank as the culprit answer? |
| The Blackout Protocol | Ezra’s maintenance token, the reversed recovery report, and the cartridge latch mark support the event trigger, contradiction, and physical removal. Sol’s route identifies an earlier relay command; the math task counts network components rather than identifying a person. | Can players separate the blackout cascade from the later removal, and resist reading structural prominence as proof? |

This is a source level logic review plus scripted verification, not a human playtest or a second human reviewer. It found no broken intended or alternate unlock path in the current data. It cannot establish that a first time player will notice each clue, reject every plausible alternative, or find the authored inference fair. Run the participant sessions in the checklist above before claiming narrative fairness.

## Human playtesting questionnaire

Use this after a participant independently finishes or stops one case. Do not reveal the solution first. Ask for a 1–5 rating (1 = strongly disagree, 5 = strongly agree) and a short explanation:

1. The essential clues were discoverable without guessing. **Fairness:** 1–5.
2. The difficulty felt appropriate, and I knew what I could try next. **Difficulty and clarity:** 1–5.
3. The mathematical task was understandable, and I could tell what its result did and did not prove. **Mathematical clarity:** 1–5.
4. I enjoyed investigating this case and would choose another. **Enjoyment:** 1–5.
5. The final explanation fit the evidence I found. **Solution satisfaction:** 1–5.
6. Which clue was strongest or weakest? Did you form a plausible alternative solution? What caused any stall, and what would make the case fairer?

Record case, time to first clue and verdict, hints used, route taken, unexplained assumptions, and participant comments with consent. Do not report results until actual participants have completed the sessions.
