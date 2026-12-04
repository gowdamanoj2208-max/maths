export type Entity = {
  id: string;
  name: string;
  type:
    | "Suspect"
    | "Witness"
    | "Evidence"
    | "Location"
    | "Event"
    | "Document"
    | "Object"
    | "Account"
    | "Message";
  description: string;
  unlockEvidence?: string[];
};
export type Link = {
  id: string;
  source: string;
  target: string;
  type: string;
  weight: number;
  cost?: number;
  verified?: boolean;
  directed?: boolean;
  hypothesis?: boolean;
  sourceEvidence?: string[];
};
export type InterviewQuestion = {
  id?: string;
  person: string;
  question: string;
  answer: string;
  requiresEvidence?: string[];
  requiresDialogue?: string[];
  requiresRelationships?: string[];
  requiresChallenge?: boolean;
  presentEvidence?: string;
  revealsEvidence?: string[];
  revealsRelationships?: string[];
  contradicts?: string[];
};
export type MathChallenge = {
  kind:
    | "walk-count"
    | "shortest-path"
    | "direct-link"
    | "component-count"
    | "matrix-rank"
    | "centrality-rank"
    | "matrix-difference";
  question: string;
  source?: string;
  target?: string;
  exponent?: number;
  requiresEvidence?: string[];
};
export type CaseEvent = {
  id: string;
  time: string;
  title: string;
  description: string;
  requiresEvidence?: string[];
  sourceEvidence?: string[];
  person?: string;
  location?: string;
  status?: "verified" | "disputed";
  before?: string[];
  after?: string[];
};
export type CaseFile = {
  id: string;
  title: string;
  difficulty: string;
  focus: string;
  briefing: string;
  directed?: boolean;
  mathChallenge?: MathChallenge;
  entities: Entity[];
  links: Link[];
  solution: string;
  solutionEvidence: string[];
  solutionExplanation: string;
  motive: string;
  events: CaseEvent[];
  interviews: InterviewQuestion[];
};
const entity = (
  id: string,
  name: string,
  type: Entity["type"],
  description: string,
): Entity => ({ id, name, type, description });
const link = (
  id: string,
  source: string,
  target: string,
  type: string,
  weight = 1,
  sourceEvidence: string[] = [],
): Link => ({
  id,
  source,
  target,
  type,
  weight,
  cost: 1,
  verified: true,
  sourceEvidence,
});
const caseData: CaseFile[] = [
  {
    id: "cipher",
    title: "The Vanishing Cipher",
    difficulty: "Easy",
    focus: "Adjacency matrices · two-step walks",
    mathChallenge: {
      kind: "walk-count",
      source: "s1",
      target: "l1",
      exponent: 2,
      requiresEvidence: ["e1"],
      question:
        "After examining the badge log, how many walks of exactly two relationships connect Mara to the North Archive?",
    },
    briefing:
      "At 22:26, a sealed research cipher case was reported missing from the North Archive. Four staff members had plausible access. Badge records, a camera maintenance note and a trace recovered at the door do not support the same account.",
    solution: "Mara Venn",
    solutionEvidence: ["e1", "e3", "e4"],
    solutionExplanation:
      "Mara’s badge opened the North Archive at 22:14. The maintenance note places her in the east corridor while she claimed the camera was already disabled, and a fiber from her archive coat was recovered on the case seal. Ilan’s dated loading-court receipt and Niko’s shift record rule out their competing access windows.",
    motive:
      "Mara planned to sell the cipher after learning the archive inventory was being audited.",
    entities: [
      entity(
        "s1",
        "Mara Venn",
        "Suspect",
        "Facilities archivist; signed for the archive master key.",
      ),
      entity(
        "s2",
        "Ilan Cross",
        "Suspect",
        "Research analyst; filed the missing-item report.",
      ),
      entity(
        "s3",
        "Niko Vale",
        "Suspect",
        "Night security officer assigned to the east wing.",
      ),
      entity(
        "s4",
        "Dr. Sera Holt",
        "Suspect",
        "Project director with authorization privileges.",
      ),
      entity(
        "w1",
        "Tess Arlow",
        "Witness",
        "Cafeteria attendant on the late shift.",
      ),
      entity(
        "e1",
        "Badge access log",
        "Evidence",
        "Reader record shows Mara’s badge opened the North Archive at 22:14.",
      ),
      entity(
        "e2",
        "Loading-court receipt",
        "Evidence",
        "A timestamped receipt places Ilan outside the facility at 22:10.",
      ),
      entity(
        "e3",
        "Camera maintenance note",
        "Document",
        "The east camera was disabled manually at 22:07 using the facilities override.",
      ),
      entity(
        "e4",
        "Seal fiber trace",
        "Evidence",
        "A distinctive blue uniform fiber from Mara’s coat is caught in the cipher case seal.",
      ),
      entity(
        "l1",
        "North Archive",
        "Location",
        "Restricted room containing the sealed cipher case.",
      ),
      entity(
        "l2",
        "Loading Court",
        "Location",
        "Exterior service area covered by a street camera.",
      ),
      entity(
        "o1",
        "Cipher case",
        "Object",
        "Sealed carrier for the confidential research file.",
      ),
      entity(
        "v1",
        "Archive entry",
        "Event",
        "A badge opens the archive door at 22:14.",
      ),
      entity(
        "v2",
        "Alarm raised",
        "Event",
        "The archive sensor reports the empty display at 22:26.",
      ),
    ],
    links: [
      link("r1", "s1", "e1", "credential used", 2, ["e1"]),
      link("r2", "e1", "l1", "recorded access", 2, ["e1"]),
      link("r3", "s2", "e2", "receipt holder", 1, ["e2"]),
      link("r4", "e2", "l2", "receipt location", 1, ["e2"]),
      link("r5", "s3", "e3", "override witnessed", 1, ["e3"]),
      link("r6", "e3", "v1", "camera disabled before", 2, ["e3"]),
      link("r7", "e4", "s1", "fiber matches uniform", 3, ["e4"]),
      link("r8", "e4", "o1", "fiber recovered from seal", 2, ["e4"]),
      link("r9", "o1", "l1", "stored in", 1),
      link("r10", "s1", "v1", "contradicted alibi", 2, ["e1", "e3"]),
      link("r11", "v1", "l1", "occurred at", 1),
      link("r12", "v2", "l1", "discovered at", 1),
      link("r13", "w1", "l2", "saw analyst at", 1, ["e2"]),
    ],
    events: [
      {
        id: "t1",
        time: "21:42",
        title: "Night shift begins",
        description: "Niko logs the east wing handover.",
        person: "Niko Vale",
      },
      {
        id: "t2",
        time: "22:07",
        title: "Camera override",
        description: "Facilities override disables the east corridor camera.",
      },
      {
        id: "t3",
        time: "22:14",
        title: "Archive entry",
        description: "Mara’s badge opens the archive reader.",
        person: "Mara Venn",
        location: "North Archive",
      },
      {
        id: "t4",
        time: "22:26",
        title: "Alarm raised",
        description: "Tess reports the empty cipher display.",
        person: "Tess Arlow",
        location: "North Archive",
      },
    ],
    interviews: [
      {
        person: "Mara Venn",
        question: "Why was your badge used at 22:14?",
        answer:
          "I was in the staff lounge. The reader must have logged an old swipe.",
      },
      {
        person: "Ilan Cross",
        question: "Where were you at 22:10?",
        answer:
          "At the loading court collecting the courier packet. The receipt is in my coat.",
      },
      {
        person: "Niko Vale",
        question: "Who disabled the east camera?",
        answer:
          "The log says a facilities override was used seven minutes before the archive entry.",
      },
      {
        person: "Tess Arlow",
        question: "Who did you see near the loading court?",
        answer: "Ilan was there at the time printed on his receipt.",
      },
      {
        person: "Dr. Sera Holt",
        question: "Who could authorize access to the North Archive?",
        answer:
          "The project team and facilities staff had access, but I did not enter the archive during the night shift.",
      },
      {
        id: "follow-cipher-mara",
        person: "Mara Venn",
        question:
          "Your badge opened the North Archive at 22:14. What were you doing there?",
        answer:
          "I returned the master key after the lounge. I did not want the audit team to know I had held it.",
        requiresEvidence: ["e1"],
        presentEvidence: "e1",
        revealsEvidence: ["e3"],
        revealsRelationships: ["r10"],
        contradicts: ["e1", "e3"],
      },
    ],
  },
  {
    id: "gallery",
    title: "The Midnight Gallery",
    difficulty: "Medium",
    focus: "Matrix powers · shortest paths · event order",
    mathChallenge: {
      kind: "shortest-path",
      source: "s1",
      target: "l1",
      requiresEvidence: ["e1"],
      question:
        "What is the minimum number of verified relationship edges connecting Theo to the Portrait Room?",
    },
    briefing:
      "A small portrait disappeared during the Halden Gallery’s midnight opening. The public doors stayed monitored; the likely route crossed a conservation corridor and two controlled rooms. Three staff accounts conflict with the swipe and pigment records.",
    solution: "Theo Marlow",
    solutionEvidence: ["e1", "e3", "e4"],
    solutionExplanation:
      "Theo’s conservation key entered the west passage before the portrait vanished. The pigment transfer on his glove matches the frame’s fresh backing, and the route diagram he submitted omits a door his own badge opened. Ren was recorded in the public hall; Jo’s usher log places them at the front entrance.",
    motive:
      "Theo had secretly promised the portrait to a private buyer to cover a conservation debt.",
    entities: [
      entity(
        "s1",
        "Theo Marlow",
        "Suspect",
        "Senior conservator; holds the west-passage conservation key.",
      ),
      entity(
        "s2",
        "Ren Ito",
        "Suspect",
        "Curator responsible for the exhibition catalogue.",
      ),
      entity(
        "s3",
        "Jo Mercer",
        "Suspect",
        "Gallery usher assigned to the public entrance.",
      ),
      entity(
        "s4",
        "Ari Bell",
        "Suspect",
        "Lighting technician with access to service corridors.",
      ),
      entity(
        "w1",
        "Etta Vale",
        "Witness",
        "Cloakroom attendant who logged staff movements.",
      ),
      entity(
        "e1",
        "West door swipe log",
        "Evidence",
        "Theo’s conservation key opened the west passage at 23:41.",
      ),
      entity(
        "e2",
        "Public hall register",
        "Document",
        "Ren signed the catalogue desk at 23:40 and remained visible to two visitors.",
      ),
      entity(
        "e3",
        "Conservation route sketch",
        "Document",
        "The route sketch omits the short west passage connected to Theo’s key.",
      ),
      entity(
        "e4",
        "Blue pigment transfer",
        "Evidence",
        "Fresh pigment on Theo’s glove matches the portrait’s retouched frame backing.",
      ),
      entity(
        "l1",
        "Halden Portrait Room",
        "Location",
        "Gallery room where the painting hung.",
      ),
      entity(
        "l2",
        "West Conservation Passage",
        "Location",
        "Staff-only route joining the portrait room and packing bay.",
      ),
      entity(
        "o1",
        "Portrait of Lysa",
        "Object",
        "Small framed portrait removed from its wall mount.",
      ),
      entity(
        "v1",
        "Passage entry",
        "Event",
        "Theo’s key opens the conservation passage.",
      ),
      entity(
        "v2",
        "Mount found empty",
        "Event",
        "Etta discovers the empty wall mount.",
      ),
    ],
    links: [
      link("r1", "s1", "e1", "key recorded in", 2, ["e1"]),
      link("r2", "e1", "l2", "opened access to", 2, ["e1"]),
      link("r3", "s2", "e2", "signed register", 1, ["e2"]),
      link("r4", "e2", "l1", "visible in", 1, ["e2"]),
      link("r5", "s1", "e3", "submitted route sketch", 1, ["e3"]),
      link("r6", "e3", "l2", "omits connected passage", 2, ["e3"]),
      link("r7", "e4", "s1", "pigment on glove", 3, ["e4"]),
      link("r8", "e4", "o1", "pigment matches frame", 2, ["e4"]),
      link("r9", "o1", "l1", "hung in", 1),
      link("r10", "s1", "v1", "key holder", 2, ["e1"]),
      link("r11", "v1", "l2", "occurred at", 1),
      link("r12", "v2", "l1", "discovered at", 1),
      link("r13", "w1", "l1", "cloakroom line of sight", 1),
      link("r14", "l2", "l1", "staff route connects to gallery", 1),
      link("r15", "e1", "l1", "swipe route enters from portrait-room side", 1, [
        "e1",
      ]),
    ],
    events: [
      {
        id: "t1",
        time: "23:18",
        title: "Opening closes",
        description: "Public visitors leave the portrait room.",
        location: "Halden Portrait Room",
      },
      {
        id: "t2",
        time: "23:41",
        title: "West passage swipe",
        description: "Theo’s conservation key opens the staff passage.",
        person: "Theo Marlow",
        location: "West Conservation Passage",
      },
      {
        id: "t3",
        time: "23:49",
        title: "Light circuit test",
        description: "Ari logs a lighting check in the east hall.",
        person: "Ari Bell",
      },
      {
        id: "t4",
        time: "00:03",
        title: "Empty mount found",
        description: "Etta reports the portrait missing.",
        person: "Etta Vale",
        location: "Halden Portrait Room",
      },
    ],
    interviews: [
      {
        person: "Theo Marlow",
        question: "Why does your sketch leave out the west passage?",
        answer: "That route is closed during public events. I did not use it.",
      },
      {
        person: "Ren Ito",
        question: "Where were you when the room closed?",
        answer:
          "At the catalogue desk. The visitor register records my signature.",
      },
      {
        person: "Jo Mercer",
        question: "Did anyone leave carrying a frame?",
        answer: "No frame passed my entrance station.",
      },
      {
        person: "Etta Vale",
        question: "What did you notice after closing?",
        answer:
          "A west-passage door clicked at 23:41, then Theo returned wearing one glove.",
      },
      {
        person: "Ari Bell",
        question: "Where were you during the west-passage swipe?",
        answer:
          "I was checking the east-hall lighting circuit; the service panel logged that test at 23:49.",
      },
      {
        id: "follow-gallery-theo",
        person: "Theo Marlow",
        question:
          "Your key opened the passage at 23:41. Why did your route sketch omit it?",
        answer:
          "I drew the public route from memory. I was in the conservation passage, but I never touched the portrait.",
        requiresEvidence: ["e1"],
        presentEvidence: "e1",
        revealsEvidence: ["e3"],
        revealsRelationships: ["r5"],
        contradicts: ["e1", "e3"],
      },
    ],
  },
  {
    id: "transaction",
    directed: true,
    title: "The Phantom Transaction",
    difficulty: "Medium",
    focus: "Directed matrices · weighted paths · centrality",
    mathChallenge: {
      kind: "direct-link",
      source: "s1",
      target: "e1",
      requiresEvidence: ["e1"],
      question:
        "In the directed network, is there a direct source edge from Luca to the signed batch header? Answer YES or NO.",
    },
    briefing:
      "A fictional cooperative’s research reserve lost 84,000 credits through a sequence of internal ledger transfers. The transfers are synthetic and no real institution or account is represented. Trace who initiated the chain and who merely received an automated posting.",
    solution: "Luca Bell",
    solutionEvidence: ["e1", "e3", "e4"],
    solutionExplanation:
      "The signed batch header identifies Luca as the initiator; the directed ledger trail runs through the bridge account and ends at his dormant vendor account. The audit token in the reconciliation memo matches his workstation. Mina approved a scheduled batch but did not create its source instruction; the time-stamped approval log distinguishes the two actions.",
    motive:
      "Luca used the reserve transfer to conceal a fictional personal debt before a scheduled audit.",
    entities: [
      entity(
        "s1",
        "Luca Bell",
        "Suspect",
        "Ledger clerk with batch-submission rights.",
      ),
      entity(
        "s2",
        "Mina Rell",
        "Suspect",
        "Treasury approver for scheduled postings.",
      ),
      entity(
        "s3",
        "Oren Pike",
        "Suspect",
        "Systems operator maintaining transfer queues.",
      ),
      entity("s4", "Sela Noor", "Suspect", "External audit liaison."),
      entity("w1", "Pax Dune", "Witness", "Night reconciliation analyst."),
      entity(
        "e1",
        "Batch header 7C",
        "Evidence",
        "Signed instruction names Luca’s workstation as the source of the transfer chain.",
      ),
      entity(
        "e2",
        "Approval queue",
        "Document",
        "Mina approved the scheduled batch after its source instruction was already submitted.",
      ),
      entity(
        "e3",
        "Directed ledger trail",
        "Evidence",
        "Synthetic entries route reserve → bridge → dormant vendor account.",
      ),
      entity(
        "e4",
        "Reconciliation token",
        "Evidence",
        "Token embedded in the batch memo matches Luca’s logged-in session.",
      ),
      entity(
        "l1",
        "Reserve ledger",
        "Account",
        "Fictional pooled research reserve account.",
      ),
      entity(
        "l2",
        "Dormant vendor ledger",
        "Account",
        "Fictional inactive vendor account at the end of the transfer chain.",
      ),
      entity(
        "o1",
        "Bridge account",
        "Account",
        "Temporary fictional ledger account used between postings.",
      ),
      entity(
        "v1",
        "Batch submitted",
        "Event",
        "Transfer batch is submitted from the clerk workstation.",
      ),
      entity(
        "v2",
        "Audit alert",
        "Event",
        "Night reconciliation flags the unexplained reserve balance.",
      ),
    ],
    links: [
      link("r1", "s1", "e1", "signed source instruction", 2, ["e1"]),
      link("r2", "e1", "v1", "submitted at", 1, ["e1"]),
      link("r3", "l1", "o1", "transferred to", 2, ["e3"]),
      link("r4", "o1", "l2", "transferred to", 2, ["e3"]),
      link("r5", "e3", "l1", "trail begins at", 1, ["e3"]),
      link("r6", "e3", "l2", "trail ends at", 1, ["e3"]),
      link("r7", "s2", "e2", "approval recorded", 1, ["e2"]),
      link("r8", "e2", "v1", "approved after submission", 1, ["e2"]),
      link("r9", "e4", "s1", "session token matches", 3, ["e4"]),
      link("r10", "s3", "o1", "queue maintenance only", 1),
      link("r11", "v1", "l1", "debit posted from", 1),
      link("r12", "v2", "l1", "detected in", 1),
      link("r13", "w1", "v2", "raised alert", 1),
      link("r14", "e1", "l1", "signed source instruction names reserve", 1, [
        "e1",
      ]),
      link("r15", "s1", "e3", "transcript admission matches session", 1, [
        "e3",
      ]),
    ],
    events: [
      {
        id: "t1",
        time: "01:12",
        title: "Source instruction created",
        description: "Batch header records Luca’s workstation.",
        person: "Luca Bell",
      },
      {
        id: "t2",
        time: "01:19",
        title: "Reserve debit posted",
        description: "Synthetic reserve balance decreases.",
      },
      {
        id: "t3",
        time: "01:22",
        title: "Bridge transfer clears",
        description: "The intermediary ledger forwards the credits.",
      },
      {
        id: "t4",
        time: "01:44",
        title: "Reconciliation alert",
        description: "Pax flags the unexplained balance.",
        person: "Pax Dune",
      },
    ],
    interviews: [
      {
        person: "Luca Bell",
        question: "Who created batch 7C?",
        answer:
          "I only reconciled the queue. The system added the source header.",
      },
      {
        person: "Mina Rell",
        question: "When did you approve the transfer?",
        answer:
          "After the batch had been submitted. The queue record confirms the order.",
      },
      {
        person: "Oren Pike",
        question: "Could the queue create a source instruction?",
        answer:
          "No. It forwards a signed instruction; it cannot originate one.",
      },
      {
        person: "Pax Dune",
        question: "What did the token show?",
        answer:
          "The token in the memo matched Luca’s active session, not the queue service.",
      },
      {
        person: "Sela Noor",
        question: "What was your role in the reserve transfer?",
        answer:
          "I reviewed the reconciliation packet after the alert; I could not submit or approve ledger batches.",
      },
      {
        id: "follow-transaction-luca",
        person: "Luca Bell",
        question:
          "The signed header identifies your session as the source. Did you create batch 7C?",
        answer:
          "I entered the source instruction before Mina approved the queue. I expected the bridge account to hide its origin.",
        requiresEvidence: ["e1"],
        presentEvidence: "e1",
        revealsEvidence: ["e3"],
        revealsRelationships: ["r15"],
        contradicts: ["e1", "e3"],
      },
    ],
  },
  {
    id: "laboratory",
    title: "The Silent Laboratory",
    difficulty: "Hard",
    focus: "Rank · redundant evidence · constraint solving",
    mathChallenge: {
      kind: "matrix-rank",
      requiresEvidence: ["e1"],
      question:
        "After examining the access buffer, what is the rank of the current binary adjacency matrix?",
    },
    briefing:
      "A prototype lens vanished from a sealed optics laboratory after a brief power interruption. Damaged instrument logs leave gaps, but access records, a calibration sheet and a fractured seal retain overlapping traces. Determine which records are independent and which repeat the same source.",
    solution: "Dr. Nera Voss",
    solutionEvidence: ["e1", "e3", "e4"],
    solutionExplanation:
      "Nera’s palm credential opened the inner vestibule during the outage. A calibration sheet signed by Nera places the lens case on the service trolley, while a matched seal fragment was recovered from her private locker. The damaged camera frame alone is inconclusive; the independent access and physical records together establish the route.",
    motive:
      "Nera intended to move the prototype before a review halted her disputed experiment.",
    entities: [
      entity(
        "s1",
        "Dr. Nera Voss",
        "Suspect",
        "Optics lead with authority to enter the inner vestibule.",
      ),
      entity(
        "s2",
        "Cal Rusk",
        "Suspect",
        "Instrumentation engineer responsible for the sensor array.",
      ),
      entity(
        "s3",
        "Mira Sol",
        "Suspect",
        "Materials technician assigned to the clean room.",
      ),
      entity(
        "s4",
        "Tomas Wren",
        "Suspect",
        "Lab safety officer controlling emergency access.",
      ),
      entity(
        "w1",
        "Ada Fen",
        "Witness",
        "Night technician who recorded the outage.",
      ),
      entity(
        "e1",
        "Palm reader buffer",
        "Evidence",
        "Recovered buffer records Nera’s credential at the inner vestibule during the outage.",
      ),
      entity(
        "e2",
        "Damaged camera frame",
        "Evidence",
        "A blurred trolley outline; source frame is incomplete and cannot identify its handler.",
      ),
      entity(
        "e3",
        "Calibration sheet",
        "Document",
        "Nera’s signed sheet records the lens case on a service trolley at 02:16.",
      ),
      entity(
        "e4",
        "Seal fragment match",
        "Evidence",
        "A fragment from the lens case seal matches residue in Nera’s locker.",
      ),
      entity(
        "l1",
        "Optics Vault",
        "Location",
        "Inner secured laboratory where the prototype was stored.",
      ),
      entity(
        "l2",
        "Service Trolley Bay",
        "Location",
        "Clean route between the vault and the staff lockers.",
      ),
      entity(
        "o1",
        "Prototype lens",
        "Object",
        "Experimental lens with a numbered tamper seal.",
      ),
      entity(
        "v1",
        "Power interruption",
        "Event",
        "A nine-minute interruption affects the camera and instrument clock.",
      ),
      entity(
        "v2",
        "Inventory discrepancy",
        "Event",
        "Morning inventory finds the vault case empty.",
      ),
    ],
    links: [
      link("r1", "s1", "e1", "credential recorded", 2, ["e1"]),
      link("r2", "e1", "l1", "inner reader buffer", 2, ["e1"]),
      link("r3", "e2", "l2", "blurred trolley only", 1, ["e2"]),
      link("r4", "s1", "e3", "signed calibration record", 1, ["e3"]),
      link("r5", "e3", "o1", "case placed on trolley", 2, ["e3"]),
      link("r6", "e4", "s1", "seal residue matched", 3, ["e4"]),
      link("r7", "e4", "o1", "fragment matches case seal", 2, ["e4"]),
      link("r8", "o1", "l1", "stored in", 1),
      link("r9", "l2", "l1", "service route joins", 1),
      link("r10", "v1", "l1", "outage affected vault", 1),
      link("r11", "v2", "l1", "found at inventory", 1),
      link("r12", "w1", "v1", "logged outage", 1),
      link("r13", "s2", "e2", "camera system owner", 1),
    ],
    events: [
      {
        id: "t1",
        time: "02:08",
        title: "Power interruption begins",
        description: "Camera and clock lose power for nine minutes.",
      },
      {
        id: "t2",
        time: "02:16",
        title: "Calibration sheet signed",
        description: "Nera records the lens case on the trolley.",
        person: "Dr. Nera Voss",
        location: "Service Trolley Bay",
      },
      {
        id: "t3",
        time: "02:17",
        title: "Inner credential buffered",
        description: "Reader buffer stores Nera’s palm credential.",
        person: "Dr. Nera Voss",
        location: "Optics Vault",
      },
      {
        id: "t4",
        time: "06:30",
        title: "Inventory discrepancy",
        description: "Ada finds the case empty and seal broken.",
        person: "Ada Fen",
        location: "Optics Vault",
      },
    ],
    interviews: [
      {
        person: "Dr. Nera Voss",
        question: "Why does your sheet place the case on a trolley?",
        answer:
          "I wrote it before the interruption. The trolley never left the bay.",
      },
      {
        person: "Cal Rusk",
        question: "Can the camera identify a face?",
        answer: "No. The surviving frame is only a blurred outline.",
      },
      {
        person: "Mira Sol",
        question: "Who could enter the inner vault?",
        answer: "The lead and safety officer had authorized credentials.",
      },
      {
        person: "Tomas Wren",
        question: "What did the buffer preserve?",
        answer:
          "One inner credential event. The reader clock was not affected by the camera outage.",
      },
      {
        person: "Ada Fen",
        question: "When was the absence discovered?",
        answer: "At morning inventory, after the outage had ended.",
      },
      {
        id: "follow-lab-nera",
        person: "Dr. Nera Voss",
        question:
          "Your palm credential appears in the buffer. Why was it used during the interruption?",
        answer:
          "I went into the vault to move the case onto the trolley. I planned to return it before review.",
        requiresEvidence: ["e1"],
        presentEvidence: "e1",
        revealsEvidence: ["e3"],
        revealsRelationships: ["r4"],
        contradicts: ["e1", "e3"],
      },
    ],
  },
  {
    id: "blackout",
    title: "The Blackout Protocol",
    difficulty: "Expert",
    focus: "Combined graphs · components · centrality",
    mathChallenge: {
      kind: "component-count",
      requiresEvidence: ["e1"],
      question:
        "After examining the relay token, how many weakly connected components are in the current verified network?",
    },
    briefing:
      "A research facility suffered a coordinated systems blackout, and a sealed data cartridge disappeared during the recovery window. Multiple access channels and contradictory staff accounts create a dense network. Separate the event cascade from the physical removal.",
    solution: "Ezra Quill",
    solutionEvidence: ["e1", "e3", "e4"],
    solutionExplanation:
      "Ezra’s maintenance token initiated the blackout sequence and opened the isolated archive relay. The network restore order he filed reverses the actual event dependency, and a cartridge latch impression matches the tool assigned to his station. High centrality is not the basis of the verdict: the source log, contradiction and physical mark are.",
    motive:
      "Ezra intended to conceal an unauthorized experiment by removing its raw data cartridge.",
    entities: [
      entity(
        "s1",
        "Ezra Quill",
        "Suspect",
        "Systems architect with a privileged maintenance token.",
      ),
      entity(
        "s2",
        "Vera Lin",
        "Suspect",
        "Data custodian responsible for the cartridge inventory.",
      ),
      entity(
        "s3",
        "Bram Osei",
        "Suspect",
        "Power engineer assigned to the emergency switchgear.",
      ),
      entity(
        "s4",
        "Yara Pell",
        "Suspect",
        "Incident coordinator who issued the recovery report.",
      ),
      entity(
        "w1",
        "Sol Renn",
        "Witness",
        "Control-room operator during the blackout.",
      ),
      entity(
        "e1",
        "Maintenance token trace",
        "Evidence",
        "Signed token trace shows Ezra initiated the blackout command.",
      ),
      entity(
        "e2",
        "Switchgear telemetry",
        "Document",
        "Bram’s manual power isolation occurred after the first network alarm.",
      ),
      entity(
        "e3",
        "Recovery sequence report",
        "Document",
        "Ezra’s report reverses the relay isolation and restore timestamps.",
      ),
      entity(
        "e4",
        "Cartridge latch mark",
        "Evidence",
        "Latch impression matches the torque driver assigned to Ezra’s station.",
      ),
      entity(
        "l1",
        "Isolated Data Vault",
        "Location",
        "Offline archive containing the research cartridge.",
      ),
      entity(
        "l2",
        "Control Room",
        "Location",
        "Monitored console for facility recovery events.",
      ),
      entity(
        "o1",
        "Research cartridge",
        "Object",
        "Sealed removable storage cartridge from the isolated vault.",
      ),
      entity(
        "v1",
        "Blackout command",
        "Event",
        "Privileged command isolates the archive relay.",
      ),
      entity(
        "v2",
        "Power isolation",
        "Event",
        "Manual switchgear isolation follows the first alarm.",
      ),
      entity(
        "v3",
        "Cartridge missing",
        "Event",
        "Inventory identifies the empty vault cradle.",
      ),
    ],
    links: [
      link("r1", "s1", "e1", "token initiated command", 3, ["e1"]),
      link("r2", "e1", "v1", "signed at command time", 2, ["e1"]),
      link("r3", "v1", "l1", "relay isolated", 2, ["e1"]),
      link("r4", "s3", "e2", "telemetry names operator", 1, ["e2"]),
      link("r5", "e2", "v2", "occurred after first alarm", 2, ["e2"]),
      link("r6", "s1", "e3", "authored recovery report", 1, ["e3"]),
      link("r7", "e3", "v1", "timestamps reversed", 2, ["e3"]),
      link("r8", "e4", "s1", "tool assignment matches", 3, ["e4"]),
      link("r9", "e4", "o1", "mark on cartridge latch", 2, ["e4"]),
      link("r10", "o1", "l1", "stored in", 1),
      link("r11", "w1", "l2", "operated at", 1),
      link("r12", "v2", "l2", "switchgear event", 1),
      link("r13", "v3", "l1", "discovered in", 1),
      link("r14", "s2", "o1", "inventory custodian", 1),
      link("r15", "s4", "e3", "distributed report", 1),
      link("r16", "e1", "l1", "token trace identifies vault relay", 1, ["e1"]),
    ],
    events: [
      {
        id: "t1",
        time: "03:02",
        title: "Blackout command",
        description: "Ezra’s maintenance token isolates the archive relay.",
        person: "Ezra Quill",
      },
      {
        id: "t2",
        time: "03:04",
        title: "First network alarm",
        description: "Sol reports the unexpected loss of archive telemetry.",
        person: "Sol Renn",
      },
      {
        id: "t3",
        time: "03:07",
        title: "Switchgear isolated",
        description: "Bram manually isolates power after the alarm.",
        person: "Bram Osei",
      },
      {
        id: "t4",
        time: "03:19",
        title: "Relay restored",
        description:
          "Recovery begins; Ezra submits a report with reversed times.",
        person: "Ezra Quill",
      },
      {
        id: "t5",
        time: "03:31",
        title: "Cartridge missing",
        description: "Vera finds the vault cradle empty.",
        person: "Vera Lin",
        location: "Isolated Data Vault",
      },
    ],
    interviews: [
      {
        person: "Ezra Quill",
        question: "Why does your report place the switchgear isolation first?",
        answer:
          "I reconstructed the sequence from memory after the system came back.",
      },
      {
        person: "Vera Lin",
        question: "Who had custody of the cartridge?",
        answer:
          "I held the inventory key, but the vault relay was isolated before the cradle was opened.",
      },
      {
        person: "Bram Osei",
        question: "When did you isolate the switchgear?",
        answer:
          "After Sol called in the first network alarm. Telemetry timestamps it at 03:07.",
      },
      {
        person: "Yara Pell",
        question: "Did you alter the recovery sequence?",
        answer: "I distributed Ezra’s report without changing its timestamps.",
      },
      {
        person: "Sol Renn",
        question: "What was the first event you observed?",
        answer:
          "The archive relay disappeared at 03:04, before the manual power isolation.",
      },
      {
        id: "follow-blackout-ezra",
        person: "Ezra Quill",
        question:
          "Your token started the relay isolation. What did you remove during the recovery window?",
        answer:
          "I took the cartridge to conceal the unapproved experiment. The recovery report reversed the order to buy time.",
        requiresEvidence: ["e1"],
        presentEvidence: "e1",
        revealsEvidence: ["e3"],
        revealsRelationships: ["r6"],
        contradicts: ["e1", "e3"],
      },
    ],
  },
];
const evidenceFollowUp = (
  id: string,
  person: string,
  question: string,
  answer: string,
  clue: string,
  relationship: string,
): InterviewQuestion => ({
  id,
  person,
  question,
  answer,
  requiresEvidence: ["e1"],
  presentEvidence: "e1",
  revealsEvidence: [clue],
  revealsRelationships: [relationship],
});
const conditionalFollowUp = (
  id: string,
  person: string,
  question: string,
  answer: string,
  conditions: Pick<
    InterviewQuestion,
    | "requiresEvidence"
    | "requiresDialogue"
    | "requiresRelationships"
    | "requiresChallenge"
    | "presentEvidence"
    | "revealsEvidence"
    | "revealsRelationships"
    | "contradicts"
  >,
): InterviewQuestion => ({ id, person, question, answer, ...conditions });
const additionalInterviews: Record<string, InterviewQuestion[]> = {
  cipher: [
    evidenceFollowUp(
      "follow-cipher-ilan",
      "Ilan Cross",
      "The badge log shows an archive entry at 22:14. What can your receipt confirm?",
      "The receipt places me at the loading court at 22:10, before the archive entry. Tess was still covering the service side then.",
      "e2",
      "r13",
    ),
    evidenceFollowUp(
      "follow-cipher-niko",
      "Niko Vale",
      "The badge log points to Mara's card. Did your security post disable the east camera?",
      "No. The facilities override is separate from my security post; the maintenance note gives its time as 22:07.",
      "e3",
      "r6",
    ),
    evidenceFollowUp(
      "follow-cipher-tess",
      "Tess Arlow",
      "The badge log places Mara inside at 22:14. Who was at the loading court earlier?",
      "I saw Ilan with the courier packet at the service window. The receipt's time matches the end of that handoff.",
      "e2",
      "r4",
    ),
    evidenceFollowUp(
      "follow-cipher-sera",
      "Dr. Sera Holt",
      "The badge log shows an entry while the east camera was unavailable. Could project approval disable that camera?",
      "No. Project authorization does not control the facilities override; the maintenance note records a separate manual action.",
      "e3",
      "r6",
    ),
  ],
  gallery: [
    evidenceFollowUp(
      "follow-gallery-ren",
      "Ren Ito",
      "The west-door log shows a staff passage opened. Where were you when the portrait room closed?",
      "I was at the catalogue desk. The public hall register bears my signature at closing, away from the service passage.",
      "e2",
      "r3",
    ),
    evidenceFollowUp(
      "follow-gallery-jo",
      "Jo Mercer",
      "The west-door log shows staff access. Did a portrait pass your public entrance?",
      "No frame left through my station. The public hall register records the room's closing traffic, while the west passage is separate.",
      "e2",
      "r4",
    ),
    evidenceFollowUp(
      "follow-gallery-etta",
      "Etta Vale",
      "The door log places Theo in the west passage. What did you notice when he returned?",
      "He came back wearing one glove. A blue pigment transfer later matched the portrait frame, not the public entrance rail.",
      "e4",
      "r8",
    ),
    evidenceFollowUp(
      "follow-gallery-ari",
      "Ari Bell",
      "The door log shows a west-passage swipe. Was your lighting test on that route?",
      "No, my test was in the east hall. The route sketch shows the west conservation passage is a separate access path.",
      "e3",
      "r6",
    ),
  ],
  transaction: [
    evidenceFollowUp(
      "follow-transaction-mina",
      "Mina Rell",
      "The signed header names Luca's session as the source. What did you approve?",
      "I approved the scheduled queue after that source instruction had been submitted. The approval record distinguishes my action from its origin.",
      "e2",
      "r8",
    ),
    evidenceFollowUp(
      "follow-transaction-oren",
      "Oren Pike",
      "The signed header names a workstation. Could the transfer queue have created it?",
      "No. The queue forwards an instruction; the directed ledger trail shows where the submitted batch travelled, not who typed the source header.",
      "e3",
      "r5",
    ),
    evidenceFollowUp(
      "follow-transaction-pax",
      "Pax Dune",
      "The signed header starts the chain. What identifies the active session?",
      "The reconciliation token in the batch memo matches Luca's logged-in workstation, not the queue service.",
      "e4",
      "r9",
    ),
    evidenceFollowUp(
      "follow-transaction-sela",
      "Sela Noor",
      "The signed header is earlier than the approval. What can the queue record establish?",
      "It timestamps Mina's approval after submission. It cannot identify the originator, but it rules out the queue as the source.",
      "e2",
      "r7",
    ),
  ],
  laboratory: [
    evidenceFollowUp(
      "follow-laboratory-cal",
      "Cal Rusk",
      "The palm-reader buffer records an entry. What does the damaged camera frame show?",
      "It only shows movement near the trolley bay. The image is too blurred to identify a person, but it fixes the camera's field of view.",
      "e2",
      "r3",
    ),
    evidenceFollowUp(
      "follow-laboratory-mira",
      "Mira Sol",
      "The reader buffer places Nera at the vault. Who signed the calibration record?",
      "Nera signed it. The calibration sheet is tied to the prototype lens, but a signature alone does not show when the lens was removed.",
      "e3",
      "r5",
    ),
    evidenceFollowUp(
      "follow-laboratory-tomas",
      "Tomas Wren",
      "The reader buffer shows the vault opened. What does the seal fragment establish?",
      "It matches the prototype's seal, which supports contact with the lens. The damaged frame cannot identify who carried it.",
      "e4",
      "r7",
    ),
    evidenceFollowUp(
      "follow-laboratory-ada",
      "Ada Fen",
      "The reader buffer shows vault access. What did the power log establish?",
      "The interruption affected the vault circuit, but its timing does not identify the person who entered. My operator log records the outage window.",
      "e2",
      "r12",
    ),
  ],
  blackout: [
    evidenceFollowUp(
      "follow-blackout-vera",
      "Vera Lin",
      "The maintenance token trace starts the blackout. What linked the missing cartridge to the vault?",
      "The latch mark came from the cartridge cradle. My inventory role gave me custody of the count, not control of the relay.",
      "e4",
      "r9",
    ),
    evidenceFollowUp(
      "follow-blackout-bram",
      "Bram Osei",
      "The token trace starts the relay isolation. When did you cut switchgear power?",
      "After the first network alarm. The telemetry timestamp is 03:07, later than the initial relay command.",
      "e2",
      "r5",
    ),
    evidenceFollowUp(
      "follow-blackout-yara",
      "Yara Pell",
      "The maintenance trace names Ezra. Who prepared the recovery sequence report?",
      "Ezra prepared it; I distributed the report. Its timestamps reverse the command and recovery order recorded in the source log.",
      "e3",
      "r15",
    ),
    evidenceFollowUp(
      "follow-blackout-sol",
      "Sol Renn",
      "The token trace shows the relay command. What did you observe before switchgear isolation?",
      "The network alarm came first. The telemetry places Bram's manual isolation later, so the two events should not be treated as one action.",
      "e2",
      "r5",
    ),
  ],
};
for (const file of caseData)
  file.interviews = file.interviews.map((question, index) => ({
    ...question,
    id: question.id ?? `opening-${file.id}-${index + 1}`,
  }));
const alternateRouteInterviews: Record<string, InterviewQuestion> = {
  cipher: conditionalFollowUp(
    "route-cipher-tess-receipt",
    "Tess Arlow",
    "The loading-court receipt is the only record you had not mentioned. What can it establish about the camera gap?",
    "It confirms the courier handoff ended before the archive entry. It does not identify who opened the archive, but it narrows the window in which the east camera was interrupted.",
    {
      requiresEvidence: ["e2"],
      requiresDialogue: ["opening-cipher-4"],
      presentEvidence: "e2",
      revealsEvidence: ["e3"],
      revealsRelationships: ["r6"],
    },
  ),
  gallery: conditionalFollowUp(
    "route-gallery-etta-register",
    "Etta Vale",
    "The public hall register rules out the front entrance. What should I inspect next?",
    "Compare the route sketch with the door log. The sketch omits the west conservation passage, which the swipe record places in use at closing.",
    {
      requiresEvidence: ["e2"],
      requiresDialogue: ["opening-gallery-4"],
      presentEvidence: "e2",
      revealsEvidence: ["e3"],
      revealsRelationships: ["r6"],
    },
  ),
  transaction: conditionalFollowUp(
    "route-transaction-pax-approval",
    "Pax Dune",
    "The approval queue is later than the signed instruction. What does that tell us to check?",
    "Follow the directed ledger trail back to its source. The approval confirms when the queue accepted the batch; it cannot identify who created the instruction.",
    {
      requiresEvidence: ["e2"],
      requiresDialogue: ["opening-transaction-4"],
      presentEvidence: "e2",
      revealsEvidence: ["e3"],
      revealsRelationships: ["r5"],
    },
  ),
  laboratory: conditionalFollowUp(
    "route-laboratory-ada-camera",
    "Ada Fen",
    "The damaged camera frame cannot identify a person. Which record can establish the vault access sequence?",
    "Compare the reader buffer with the calibration sheet. The buffer fixes the entry window; the signed calibration sheet links the prototype lens to that window.",
    {
      requiresEvidence: ["e2"],
      requiresDialogue: ["opening-laboratory-5"],
      presentEvidence: "e2",
      revealsEvidence: ["e3"],
      revealsRelationships: ["r4"],
    },
  ),
  blackout: conditionalFollowUp(
    "route-blackout-sol-telemetry",
    "Sol Renn",
    "The switchgear telemetry starts after the first alarm. What record can reconstruct the earlier command?",
    "The recovery sequence report reverses the order of the relay command and manual isolation. Compare its timestamps with the signed maintenance token.",
    {
      requiresEvidence: ["e2"],
      requiresDialogue: ["opening-blackout-5"],
      presentEvidence: "e2",
      revealsEvidence: ["e3"],
      revealsRelationships: ["r7"],
    },
  ),
};
const culpritClarifications: Record<string, InterviewQuestion> = {
  cipher: conditionalFollowUp(
    "clarify-cipher-mara",
    "Mara Venn",
    "You said you returned the master key after the lounge. What does the seal fiber add to that account?",
    "The fiber places my coat at the case after I left the lounge. I kept the key longer than I admitted, then tried to make the camera gap look like an old fault.",
    {
      requiresEvidence: ["e1", "e4"],
      requiresDialogue: ["follow-cipher-mara"],
      requiresRelationships: ["r10"],
      presentEvidence: "e4",
      contradicts: ["e1", "e3"],
    },
  ),
  gallery: conditionalFollowUp(
    "clarify-gallery-theo",
    "Theo Marlow",
    "The pigment is on your glove, and Etta saw you return wearing one. Why did you say you never touched the portrait?",
    "I moved it through the conservation passage. I thought the missing route on my sketch would keep the frame transfer from being connected to me.",
    {
      requiresEvidence: ["e1", "e4"],
      requiresDialogue: ["follow-gallery-theo"],
      requiresRelationships: ["r5"],
      presentEvidence: "e4",
      contradicts: ["e1", "e3"],
    },
  ),
  transaction: conditionalFollowUp(
    "clarify-transaction-luca",
    "Luca Bell",
    "The reconciliation token matches your session. Was the queue operator responsible for creating the source instruction?",
    "No. I typed the instruction before Mina approved it. The directed trail follows the transfer, while the signed header identifies its origin.",
    {
      requiresEvidence: ["e1", "e4"],
      requiresDialogue: ["follow-transaction-luca"],
      requiresRelationships: ["r15"],
      presentEvidence: "e4",
      contradicts: ["e1", "e3"],
    },
  ),
  laboratory: conditionalFollowUp(
    "clarify-laboratory-nera",
    "Dr. Nera Voss",
    "The seal fragment matches the prototype, while your calibration sheet is signed. What did you do with the lens?",
    "I removed it during the interruption and put it on the trolley. The signature and seal are consistent with my access, even though neither record alone proves the transfer.",
    {
      requiresEvidence: ["e1", "e4"],
      requiresDialogue: ["follow-lab-nera"],
      requiresRelationships: ["r4"],
      presentEvidence: "e4",
      contradicts: ["e1", "e3"],
    },
  ),
  blackout: conditionalFollowUp(
    "clarify-blackout-ezra",
    "Ezra Quill",
    "The latch mark matches the missing cartridge, and your token started the relay isolation. What did you change in the report?",
    "I took the cartridge and reversed the recovery order to delay discovery. The telemetry shows the switchgear action came after my relay command.",
    {
      requiresEvidence: ["e1", "e4"],
      requiresDialogue: ["follow-blackout-ezra"],
      requiresRelationships: ["r6"],
      presentEvidence: "e4",
      contradicts: ["e1", "e3"],
    },
  ),
};
const mathEpilogues: Record<string, InterviewQuestion> = {
  cipher: conditionalFollowUp(
    "math-cipher-mara",
    "Mara Venn",
    "The two-step walk count is confirmed. Does that result by itself prove who entered the archive?",
    "No. It shows a route in the visible network, not guilt. The badge timestamp, seal fiber, and my changing account are what connect me to the removal.",
    {
      requiresDialogue: ["clarify-cipher-mara"],
      requiresChallenge: true,
      requiresRelationships: ["r10"],
    },
  ),
  gallery: conditionalFollowUp(
    "math-gallery-theo",
    "Theo Marlow",
    "The shortest verified route reaches the portrait room through the west passage. Is shortest path enough to establish responsibility?",
    "No. It identifies an access route. The swipe log, pigment transfer, and my own account establish that I used it.",
    {
      requiresDialogue: ["clarify-gallery-theo"],
      requiresChallenge: true,
      requiresRelationships: ["r5"],
    },
  ),
  transaction: conditionalFollowUp(
    "math-transaction-luca",
    "Luca Bell",
    "The directed graph confirms the source-to-ledger chain. What does direction tell you that a simple connection would not?",
    "It preserves which account sent value to the next. The signed header and session token identify who initiated the chain; direction alone would not identify the operator.",
    {
      requiresDialogue: ["clarify-transaction-luca"],
      requiresChallenge: true,
      requiresRelationships: ["r15"],
    },
  ),
  laboratory: conditionalFollowUp(
    "math-laboratory-nera",
    "Dr. Nera Voss",
    "The evidence-visible matrix has the required rank. Does rank identify who removed the lens?",
    "No. Rank describes independent structure in the visible relationships. The reader buffer, calibration record, and seal fragment support the access sequence; my statement explains the removal.",
    {
      requiresDialogue: ["clarify-laboratory-nera"],
      requiresChallenge: true,
      requiresRelationships: ["r4"],
    },
  ),
  blackout: conditionalFollowUp(
    "math-blackout-ezra",
    "Ezra Quill",
    "The visible network has the reported number of components. Can that statistic establish who removed the cartridge?",
    "No. It describes which records and people are connected. The signed token, reversed report, and latch mark support the sequence and my involvement.",
    {
      requiresDialogue: ["clarify-blackout-ezra"],
      requiresChallenge: true,
      requiresRelationships: ["r6"],
    },
  ),
};
const stagedInterviews: Record<string, InterviewQuestion[]> = {
  cipher: [alternateRouteInterviews.cipher, culpritClarifications.cipher, mathEpilogues.cipher],
  gallery: [alternateRouteInterviews.gallery, culpritClarifications.gallery, mathEpilogues.gallery],
  transaction: [alternateRouteInterviews.transaction, culpritClarifications.transaction, mathEpilogues.transaction],
  laboratory: [alternateRouteInterviews.laboratory, culpritClarifications.laboratory, mathEpilogues.laboratory],
  blackout: [alternateRouteInterviews.blackout, culpritClarifications.blackout, mathEpilogues.blackout],
};
for (const file of caseData) {
  file.interviews.push(...(additionalInterviews[file.id] ?? []));
  file.interviews.push(...(stagedInterviews[file.id] ?? []));
}
// In every built-in mystery the third authored clue is gated behind examination of its access record.
for (const file of caseData) {
  const followUpClue = file.entities.find((item) => item.id === "e3");
  if (followUpClue) followUpClue.unlockEvidence = ["e1"];
}
const eventSources: Record<string, Record<string, string[]>> = {
  cipher: { t2: ["e3"], t3: ["e1"], t4: ["e4"] },
  gallery: { t2: ["e1"], t4: ["e4"] },
  transaction: { t1: ["e1"], t2: ["e3"], t3: ["e3"], t4: ["e4"] },
  laboratory: { t1: ["e2"], t2: ["e3"], t3: ["e1"], t4: ["e4"] },
  blackout: { t1: ["e1"], t2: ["e2"], t3: ["e2"], t4: ["e3"], t5: ["e4"] },
};
for (const file of caseData)
  for (const event of file.events) {
    const sources = eventSources[file.id]?.[event.id];
    if (sources) event.sourceEvidence = sources;
    if (file.id === "blackout" && event.id === "t4") event.status = "disputed";
  }
export const cases: CaseFile[] = caseData;
