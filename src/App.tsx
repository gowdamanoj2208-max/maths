import React, { Suspense, useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";
import {
  Activity,
  ArrowRight,
  Atom,
  BookOpen,
  Check,
  ChevronRight,
  Database,
  Download,
  FileSearch,
  Filter,
  GitBranch,
  Grid2X2,
  Lightbulb,
  Network,
  Plus,
  RotateCcw,
  Search,
  Shield,
  Target,
  Timer,
  Users,
} from "lucide-react";
const InvestigationGraph = React.lazy(
  () => import("./components/InvestigationGraph"),
);
import {
  cases,
  type CaseFile,
  type Entity,
  type Link as CaseLink,
  type MathChallenge,
  type InterviewQuestion,
  type CaseEvent,
} from "./data/cases";
import { validateCaseData } from "./engine/caseValidation";
import {
  adjacency,
  components,
  degreeMetrics,
  eigenvectorCentrality,
  incomingEigenvectorCentrality,
  power,
  rank,
  shortestPath,
  matrixDifference,
  reachabilityMatrix,
  evidenceIncidence,
  inverse,
  gaussianElimination,
  classifyLinearSystem,
  dijkstra,
  strongComponents,
  determinant,
} from "./engine/math";
import { useGame } from "./stores/game";
import {
  challengeHints,
  challengeIsUnlocked,
  evaluateChallenge,
} from "./engine/challenges";
import { dialogueAvailability } from "./engine/dialogue";
import "./style.css";
import { saveCsv } from "./utils";
const CUSTOM_CASES_KEY = "crimematrix-custom-cases",
  PLAYTEST_CASES_KEY = "crimematrix-playtests";
const EMPTY_IDS: string[] = [];
function readCaseList(key: string): CaseFile[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value)
      ? value.filter((x) => x && typeof x === "object")
      : [];
  } catch {
    return [];
  }
}
function getCases(includePlaytests = true): CaseFile[] {
  return [
    ...cases,
    ...readCaseList(CUSTOM_CASES_KEY),
    ...(includePlaytests ? readCaseList(PLAYTEST_CASES_KEY) : []),
  ];
}
function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}
function editableCase(value: unknown): CaseFile {
  const base = emptyCase();
  if (!value || typeof value !== "object" || Array.isArray(value)) return base;
  const raw = value as Record<string, unknown>,
    knownTypes: Entity["type"][] = [
      "Suspect",
      "Witness",
      "Evidence",
      "Location",
      "Event",
      "Document",
      "Object",
      "Account",
      "Message",
    ];
  const entities: Entity[] = Array.isArray(raw.entities)
    ? raw.entities
        .filter((item) => item && typeof item === "object")
        .map((item: any) => ({
          id: typeof item.id === "string" ? item.id : "",
          name: typeof item.name === "string" ? item.name : "",
          type: knownTypes.includes(item.type) ? item.type : "Suspect",
          description:
            typeof item.description === "string" ? item.description : "",
          unlockEvidence: stringList(item.unlockEvidence),
        }))
    : [];
  const links: CaseLink[] = Array.isArray(raw.links)
    ? raw.links
        .filter((item) => item && typeof item === "object")
        .map((item: any) => ({
          id: typeof item.id === "string" ? item.id : "",
          source: typeof item.source === "string" ? item.source : "",
          target: typeof item.target === "string" ? item.target : "",
          type: typeof item.type === "string" ? item.type : "",
          weight: typeof item.weight === "number" ? item.weight : 0,
          cost: typeof item.cost === "number" ? item.cost : 1,
          directed: typeof item.directed === "boolean" ? item.directed : undefined,
          verified: item.verified !== false,
          hypothesis: false,
          sourceEvidence: stringList(item.sourceEvidence),
        }))
    : [];
  const events: CaseEvent[] = Array.isArray(raw.events)
    ? raw.events
        .filter((item) => item && typeof item === "object")
        .map((item: any) => ({
          id: typeof item.id === "string" ? item.id : "",
          time: typeof item.time === "string" ? item.time : "00:00",
          title: typeof item.title === "string" ? item.title : "",
          description:
            typeof item.description === "string" ? item.description : "",
          sourceEvidence: stringList(item.sourceEvidence),
          requiresEvidence: stringList(item.requiresEvidence),
          before: stringList(item.before),
          after: stringList(item.after),
          person: typeof item.person === "string" ? item.person : undefined,
          location:
            typeof item.location === "string" ? item.location : undefined,
          status: item.status === "disputed" ? "disputed" : "verified",
        }))
    : [];
  const interviews: InterviewQuestion[] = Array.isArray(raw.interviews)
    ? raw.interviews
        .filter((item) => item && typeof item === "object")
        .map((item: any, index: number) => ({
          id: typeof item.id === "string" ? item.id : "question-" + index,
          person: typeof item.person === "string" ? item.person : "",
          question: typeof item.question === "string" ? item.question : "",
          answer: typeof item.answer === "string" ? item.answer : "",
          requiresEvidence: stringList(item.requiresEvidence),
          requiresDialogue: stringList(item.requiresDialogue),
          requiresRelationships: stringList(item.requiresRelationships),
          requiresChallenge: item.requiresChallenge === true,
          presentEvidence:
            typeof item.presentEvidence === "string"
              ? item.presentEvidence
              : undefined,
          revealsEvidence: stringList(item.revealsEvidence),
          revealsRelationships: stringList(item.revealsRelationships),
          contradicts: stringList(item.contradicts),
        }))
    : [];
  const challenge =
    raw.mathChallenge && typeof raw.mathChallenge === "object"
      ? (raw.mathChallenge as MathChallenge)
      : base.mathChallenge!;
  return {
    ...base,
    ...raw,
    directed: raw.directed === true,
    id: typeof raw.id === "string" ? raw.id : base.id,
    title: typeof raw.title === "string" ? raw.title : "",
    difficulty: typeof raw.difficulty === "string" ? raw.difficulty : "Medium",
    focus: typeof raw.focus === "string" ? raw.focus : "",
    briefing: typeof raw.briefing === "string" ? raw.briefing : "",
    entities,
    links,
    events,
    interviews,
    solution: typeof raw.solution === "string" ? raw.solution : "",
    solutionEvidence: stringList(raw.solutionEvidence),
    solutionExplanation:
      typeof raw.solutionExplanation === "string"
        ? raw.solutionExplanation
        : "",
    motive: typeof raw.motive === "string" ? raw.motive : "",
    mathChallenge: challenge,
  };
}
const nav = [
  ["/cases", "CASE ARCHIVE"],
  ["/case/:id/board", "INVESTIGATION BOARD"],
  ["/case/:id/evidence", "EVIDENCE LAB"],
  ["/case/:id/matrix", "MATRIX INTELLIGENCE"],
  ["/case/:id/timeline", "TIMELINE"],
  ["/case/:id/interrogation", "INTERROGATION"],
  ["/case/:id/verdict", "FINAL VERDICT"],
  ["/case-builder", "CASE CREATOR"],
];
function Shell({ children }: { children: React.ReactNode }) {
  const id = useGame((s) => s.active),
    cf = getCases().find((c) => c.id === id)!;
  const [recoveryNotice, setRecoveryNotice] = useState(() =>
    localStorage.getItem("crimematrix-save-recovery-notice") ?? "",
  );
  return (
    <div className="shell">
      <aside>
        <Link to="/" className="brand">
          <span className="mark">
            <Network size={20} />
          </span>
          <span>
            CRIME<span className="amber">MATRIX</span>
            <small>INVESTIGATION SYSTEM</small>
          </span>
        </Link>
        <div className="side-label">WORKSPACE</div>
        <nav>
          {nav.map(([path, label], i) => (
            <NavLink
              key={label}
              to={path.replace(":id", id)}
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              <span className="nav-icon">
                {
                  [
                    <Database />,
                    <Network />,
                    <FileSearch />,
                    <Grid2X2 />,
                    <Timer />,
                    <Users />,
                    <Target />,
                    <Plus />,
                  ][i]
                }
              </span>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="side-case">
          <div className="side-label">ACTIVE CASE</div>
          <b>{cf.title}</b>
          <span>
            {cf.id.toUpperCase()} · {cf.difficulty.toUpperCase()}
          </span>
          <Link to="/cases">
            Change case <ChevronRight size={13} />
          </Link>
        </div>
        <div className="profile">
          <div className="avatar">D</div>
          <span>
            <b>FIELD DETECTIVE</b>
            <small>SESSION ACTIVE</small>
          </span>
          <Activity size={15} />
        </div>
      </aside>
      <main>
        <header>
          <div className="crumb">
            CASEWORK <ChevronRight size={12} /> {cf.id.toUpperCase()}{" "}
            <ChevronRight size={12} /> <span>{cf.title}</span>
          </div>
          <div className="head-right">
            <span className="live">
              <i /> SYSTEM ONLINE
            </span>
            <span className="monos">LOCAL SESSION</span>
          </div>
        </header>
        {recoveryNotice && (
          <div className="save-recovery" role="alert">
            <p>{recoveryNotice}</p>
            <button
              className="ghost"
              onClick={() => {
                localStorage.removeItem("crimematrix-save-recovery-notice");
                setRecoveryNotice("");
              }}
            >
              Dismiss save notice
            </button>
          </div>
        )}
        <div className="content">{children}</div>
        <footer>
          <span>CRIMEMATRIX INTELLIGENCE DIVISION</span>
          <span>ALL CASE DATA IS FICTIONAL · CLIENT SIDE SESSION</span>
        </footer>
      </main>
    </div>
  );
}
function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="eyebrow">
      <span /> {children}
    </div>
  );
}
function Title({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub: string;
}) {
  return (
    <div className="page-title">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1>{title}</h1>
      <p>{sub}</p>
    </div>
  );
}
function Landing() {
  return (
    <div className="landing">
      <div className="landing-grid" />
      <div className="landing-nav">
        <b>
          CRIME<span className="amber">MATRIX</span>
        </b>
        <span>FICTIONAL INVESTIGATION SIMULATOR</span>
      </div>
      <div className="landing-copy">
        <Eyebrow>MATHEMATICS OF MYSTERY</Eyebrow>
        <h1>
          Every connection
          <br />
          is a <em>clue.</em>
        </h1>
        <p>
          Some mysteries cannot be solved by instinct alone.
          <br />
          Trace the network. Test the evidence. Find what connects.
        </p>
        <Link className="button primary" to="/cases">
          Enter Investigation <ArrowRight size={17} />
        </Link>
        <div className="landing-meta">
          <span>01 / ANALYZE</span>
          <span>02 / CONNECT</span>
          <span>03 / DEDUCE</span>
        </div>
      </div>
      <div className="orbit o1" />
      <div className="orbit o2" />
      <div className="land-node n1">E-04</div>
      <div className="land-node n2">S-01</div>
      <div className="land-node n3">T+02</div>
      <div className="land-lines" />
      <div className="landing-bottom">
        A CASEWORK SYSTEM FOR THE CURIOUS{" "}
        <span>EST. 2026 · FICTIONAL CASE FILES</span>
      </div>
    </div>
  );
}
function Archives() {
  const [q, setQ] = useState(""),
    [difficulty, setD] = useState("All");
  const completed = useGame((s) => s.completed);
  const rows = getCases(false).filter(
    (c) =>
      (difficulty === "All" || c.difficulty === difficulty) &&
      `${c.title} ${c.focus} ${c.briefing}`
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const setActive = useGame((s) => s.setActive);
  return (
    <>
      <Title
        eyebrow="CLASSIFIED CASE FILES"
        title="Case archives"
        sub="Select a file to open an investigation. Each case is fictional and independently solvable from its evidence."
      />
      <section className="archive-tools">
        <div className="searchbox">
          <Search size={15} />
          <input
            aria-label="Search case files"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search case files…"
          />
        </div>
        <label>
          <Filter size={14} />
          <select
            aria-label="Filter cases by difficulty"
            value={difficulty}
            onChange={(e) => setD(e.target.value)}
          >
            <option>All</option>
            {["Easy", "Medium", "Hard", "Expert"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <span className="result-count">{rows.length} FILES</span>
      </section>
      <div className="cases-grid">
        {rows.map((c, i) => (
          <article className="case-card" key={c.id}>
            <div className="case-top">
              <span className="case-no">CASE / 00{i + 1}</span>
              <span className={`difficulty ${c.difficulty.toLowerCase()}`}>
                {c.difficulty}
              </span>
            </div>
            <div className="case-art">
              <div className="art-orbit" />
              <Network size={62} strokeWidth={0.7} />
              <small>NETWORK MAP · {c.entities.length} ENTITIES</small>
            </div>
            <div className="case-body">
              <h2>{c.title}</h2>
              <p>{c.briefing}</p>
              <div className="focus">
                <Atom size={14} />
                {c.focus}
              </div>
              <div className="case-bottom">
                <span>
                  {completed[c.id] !== undefined ? (
                    <>
                      <Check size={14} /> COMPLETE · {completed[c.id]}%
                    </>
                  ) : (
                    "OPEN INVESTIGATION"
                  )}
                </span>
                <button
                  className="button small"
                  onClick={() => {
                    setActive(c.id);
                    location.href = `/case/${c.id}/board`;
                  }}
                >
                  Open file <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
      <div className="archive-foot">
        <span>ARCHIVE STATUS: DECLASSIFIED TRAINING MATERIAL</span>
        <span>LOCAL PROGRESS SAVED AUTOMATICALLY</span>
      </div>
    </>
  );
}
function CaseHeader({ section }: { section: string }) {
  const id = useParams().id ?? useGame((s) => s.active),
    c = getCases().find((x) => x.id === id) ?? cases[0];
  useEffect(() => {
    useGame.getState().setActive(c.id);
  }, [c.id]);
  return (
    <>
      <div className="case-banner">
        <div>
          <span className="case-no">
            FILE {c.id.toUpperCase()} <b>·</b> {section.toUpperCase()}
          </span>
          <h2>{c.title}</h2>
          <p>{c.focus}</p>
        </div>
        <div className="status-chip">
          <i /> OPEN INVESTIGATION{" "}
          {id.startsWith("playtest-") && (
            <Link to="/case-builder">RETURN TO CREATOR</Link>
          )}
        </div>
      </div>
    </>
  );
}
function Board() {
  const c =
      getCases().find(
        (x) => x.id === (useParams().id ?? useGame.getState().active),
      ) ?? cases[0],
    [selected, setSelected] = useState(""),
    [filter, setFilter] = useState("All"),
    [relationFilter, setRelationFilter] = useState("All"),
    [query, setQuery] = useState(""),
    [hypothesisTarget, setHypothesisTarget] = useState(""),
    [pathTarget, setPathTarget] = useState(""),
    [path, setPath] = useState<string[] | null>(null),
    [pathStatus, setPathStatus] = useState(String());
  const note = useGame((s) => s.note),
    notes = useGame((s) => s.notes),
    addHypothesis = useGame((s) => s.addHypothesis),
    removeHypothesis = useGame((s) => s.removeHypothesis),
    discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    hypothesisRecords = useGame((s) => s.hypotheses[c.id]),
    revealedRelationships = useGame(
      (s) => s.revealedRelationships[c.id] ?? EMPTY_IDS,
    ),
    matrixSelection = useGame((s) => s.matrixSelection[c.id] ?? EMPTY_IDS);
  const available = c.entities.filter(
      (e) =>
        !["Evidence", "Document", "Object", "Message"].includes(e.type) ||
        discovered.includes(e.id),
    ),
    ents = available.filter((e) => filter === "All" || e.type === filter),
    visibleIds = new Set(ents.map((e) => e.id)),
    linkPool = c.links.filter(
      (e) =>
        visibleIds.has(e.source) &&
        visibleIds.has(e.target) &&
        (!e.sourceEvidence?.length ||
          e.sourceEvidence.every((id) => discovered.includes(id)) ||
          revealedRelationships.includes(e.id)),
    ),
    links = linkPool.filter(
      (e) => relationFilter === "All" || e.type === relationFilter,
    ),
    hypotheses = (hypothesisRecords ?? []).filter(
      (e) => visibleIds.has(e.source) && visibleIds.has(e.target),
    ),
    graphEdges = [...links, ...hypotheses],
    entity = ents.find((e) => e.id === selected),
    networkMatrix = adjacency(
      ents.map((e) => e.id),
      links,
    ),
    effectiveDirected = links.some(
      (link) => link.directed ?? c.directed ?? false,
    ),
    networkMetrics = degreeMetrics(networkMatrix, effectiveDirected),
    nodeScores = effectiveDirected
      ? incomingEigenvectorCentrality(networkMatrix)
      : eigenvectorCentrality(networkMatrix),
    entityIndex = ents.findIndex((e) => e.id === entity?.id);
  useEffect(() => {
    if (matrixSelection[0] && ents.some((e) => e.id === matrixSelection[0]))
      setSelected(matrixSelection[0]);
  }, [matrixSelection.join("|"), c.id]);
  const byId = (id: string) => ents.find((e) => e.id === id)!;
  return (
    <>
      <CaseHeader section="Investigation board" />
      <div className="toolbar">
        <div className="searchbox compact">
          <Search size={14} />
          <input
            aria-label="Search investigation entities"
            placeholder="Find an entity…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter entities by type"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All</option>
          {[
            "Suspect",
            "Witness",
            "Evidence",
            "Location",
            "Event",
            "Document",
            "Object",
            "Message",
            "Account",
          ].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Filter relationships by type"
          value={relationFilter}
          onChange={(e) => setRelationFilter(e.target.value)}
        >
          <option value="All">All relationships</option>
          {[...new Set(linkPool.map((e) => e.type))].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          className="ghost"
          onClick={() => {
            setPath(null);
            setPathStatus("");
          }}
        >
          <RotateCcw size={14} /> Clear path
        </button>
        {c.id.startsWith("playtest-") && (
          <details className="debug-inspector">
            <summary>Author debug</summary>
            <p>
              {validateCaseData(c).errors.join(" · ") ||
                "No structural validation errors."}
            </p>
            {c.interviews.map((q, i) => (
              <small key={q.id ?? i}>
                {q.person}: requires{" "}
                {(q.requiresEvidence ?? []).join(", ") || "none"}; presents{" "}
                {q.presentEvidence ?? "none"}; reveals{" "}
                {(q.revealsEvidence ?? []).join(", ") || "none"}
              </small>
            ))}
          </details>
        )}
        <span className="toolbar-right">
          <span className="monos">
            {ents.length} NODES · {links.length} LINKS
          </span>
          <button
            className="ghost"
            onClick={() => {
              const blob = new Blob(
                [
                  JSON.stringify(
                    { nodes: ents, edges: links, hypotheses },
                    null,
                    2,
                  ),
                ],
                { type: "application/json" },
              );
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `${c.id}-network.json`;
              a.click();
            }}
          >
            <Download size={14} /> Export
          </button>
        </span>
      </div>
      <div className="board-layout">
        <section className="graph-panel">
          <Suspense
            fallback={
              <div className="graph-loading" role="status">
                Loading investigation graph…
              </div>
            }
          >
            <InvestigationGraph
              nodes={ents}
              edges={graphEdges}
              selectedId={selected}
              pathIds={[...(path ?? []), ...matrixSelection]}
              search={query}
              directed={Boolean(c.directed)}
              onSelect={setSelected}
            />
          </Suspense>
          <div className="graph-legend">
            <span>
              <i className="suspect" /> SUSPECT
            </span>
            <span>
              <i className="evidence" /> EVIDENCE
            </span>
            <span>
              <i className="place" /> PLACE / EVENT
            </span>
          </div>
          <div className="graph-stats">
            <span>
              <Network size={13} />{" "}
              {
                components(
                  ents.map((e) => e.id),
                  links,
                ).length
              }{" "}
              COMPONENTS
            </span>
            <span>
              <GitBranch size={13} /> NETWORK GRAPH
            </span>
          </div>
        </section>
        <aside className="entity-panel">
          {entity ? (
            <>
              <div className="panel-tag">
                ENTITY DOSSIER <span>#{entity.id.toUpperCase()}</span>
              </div>
              <div className="entity-icon">
                <Shield size={21} />
              </div>
              <span className={`type-label ${entity.type.toLowerCase()}`}>
                {entity.type}
              </span>
              <h3>{entity.name}</h3>
              <p className="entity-desc">{entity.description}</p>
              <div className="stat-strip">
                <span>
                  {effectiveDirected ? "OUT / IN DEGREE" : "DEGREE"}{" "}
                  <b>
                    {effectiveDirected
                      ? `${networkMetrics.outDegree?.[entityIndex]} / ${networkMetrics.inDegree?.[entityIndex]}`
                      : networkMetrics.degree[entityIndex]}
                  </b>
                </span>
                <span>
                  {effectiveDirected ? "INCOMING CENTRALITY" : "CENTRALITY"}{" "}
                  <b>{nodeScores.scores[entityIndex]?.toFixed(3) ?? "—"}</b>
                </span>
              </div>
              <div className="panel-section">
                <h4>
                  DIRECT CONNECTIONS{" "}
                  <span>
                    {
                      links.filter(
                        (l) => l.source === entity.id || l.target === entity.id,
                      ).length
                    }
                  </span>
                </h4>
                {links
                  .filter(
                    (l) => l.source === entity.id || l.target === entity.id,
                  )
                  .map((l) => {
                    const other = byId(
                      l.source === entity.id ? l.target : l.source,
                    );
                    return (
                      <div className="connection" key={l.id}>
                        <span className="conn-type">
                          {l.verified === false ? "DISPUTED" : "VERIFIED"} ·{" "}
                          {l.type} · cost {l.cost ?? 1} ·{" "}
                          {l.sourceEvidence?.length
                            ? "source " + l.sourceEvidence.join(", ")
                            : "case record"}
                        </span>
                        <button onClick={() => setSelected(other.id)}>
                          {other.name}
                          <ChevronRight size={12} />
                        </button>
                      </div>
                    );
                  })}
              </div>
              <div className="panel-section">
                <h4>
                  PLAYER HYPOTHESES{" "}
                  <span>
                    {
                      hypotheses.filter(
                        (h) => h.source === entity.id || h.target === entity.id,
                      ).length
                    }
                  </span>
                </h4>
                <label className="note-label">
                  POSSIBLE CONNECTION TO
                  <select
                    value={hypothesisTarget}
                    onChange={(e) => setHypothesisTarget(e.target.value)}
                  >
                    <option value="">Select an entity…</option>
                    {ents
                      .filter((e) => e.id !== entity.id)
                      .map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name}
                        </option>
                      ))}
                  </select>
                </label>
                <button
                  className="outline full"
                  disabled={
                    !hypothesisTarget ||
                    !ents.some(
                      (e) => e.id === hypothesisTarget && e.id !== entity.id,
                    )
                  }
                  onClick={() => {
                    if (!hypothesisTarget || hypothesisTarget === entity.id)
                      return;
                    addHypothesis(c.id, {
                      id: `hyp-${Date.now()}`,
                      source: entity.id,
                      target: hypothesisTarget,
                      type: "hypothesis",
                      weight: 1,
                      verified: false,
                      hypothesis: true,
                    });
                    setHypothesisTarget("");
                  }}
                >
                  Draw hypothetical link
                </button>
                {hypotheses
                  .filter(
                    (h) => h.source === entity.id || h.target === entity.id,
                  )
                  .map((h) => (
                    <div className="connection" key={h.id}>
                      <span className="conn-type">
                        UNVERIFIED PLAYER THEORY
                      </span>
                      <button onClick={() => removeHypothesis(c.id, h.id)}>
                        Remove{" "}
                        {
                          byId(h.source === entity.id ? h.target : h.source)
                            .name
                        }
                      </button>
                    </div>
                  ))}
              </div>
              <label className="note-label">
                FIND PATH TO
                <select
                  value={pathTarget}
                  onChange={(e) => setPathTarget(e.target.value)}
                >
                  <option value="">Select destination…</option>
                  {ents
                    .filter((e) => e.id !== entity.id)
                    .map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.name}
                      </option>
                    ))}
                </select>
              </label>
              <button
                className="outline full"
                disabled={!pathTarget}
                onClick={() => {
                  if (pathTarget) {
                    const route = shortestPath(
                      ents.map((e) => e.id),
                      links,
                      entity.id,
                      pathTarget,
                      c.directed ?? false,
                    );
                    setPath(route ?? []);
                    setPathStatus(
                      route
                        ? `Shortest path · ${route.length - 1} relationships`
                        : "No path exists with the current relationship directions.",
                    );
                  }
                }}
              >
                <GitBranch size={14} /> Find shortest path
              </button>
              <button
                className="outline full"
                disabled={!pathTarget}
                onClick={() => {
                  if (!pathTarget) return;
                  const result = dijkstra(
                    ents.map((e) => e.id),
                    links.map((link) => ({
                      source: link.source,
                      target: link.target,
                      cost: link.cost ?? 1,
                      directed: link.directed,
                    })),
                    entity.id,
                    pathTarget,
                    c.directed ?? false,
                  );
                  setPath(result?.path ?? []);
                  setPathStatus(
                    result
                      ? "Least-cost route · " + result.cost + " units"
                      : "No route exists with the current verified links.",
                  );
                }}
              >
                <GitBranch size={14} /> Find least-cost route
              </button>
              {pathStatus && (
                <p className="math-kicker" role="status">
                  {pathStatus}
                </p>
              )}
              <button
                className="outline full"
                onClick={() => {
                  if (!entity) return;
                  const part =
                    components(
                      ents.map((e) => e.id),
                      links,
                    ).find((group) => group.includes(entity.id)) ?? [];
                  setPath(part);
                  setPathStatus(
                    `Connected component · ${part.length} entities`,
                  );
                }}
              >
                <Network size={14} /> Highlight connected component
              </button>
              <label className="note-label">
                DETECTIVE NOTE
                <textarea
                  value={notes[`${c.id}:${entity.id}`] ?? ""}
                  onChange={(e) => note(`${c.id}:${entity.id}`, e.target.value)}
                  placeholder="Record your observations…"
                />
              </label>
              <button
                className="ghost full"
                onClick={() => useGame.getState().discover(c.id, entity.id)}
              >
                <Lightbulb size={14} /> Mark as examined
              </button>
            </>
          ) : (
            <div className="empty-panel">
              <Network />
              <h3>Select a node</h3>
              <p>Choose an entity to inspect its relationships and details.</p>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
function Evidence() {
  const c = getCases().find(
      (x) => x.id === (useParams().id ?? useGame.getState().active),
    )!,
    discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    discover = useGame((s) => s.discover);
  const evidence = c.entities.filter((e) =>
    ["Evidence", "Document", "Object", "Message"].includes(e.type),
  );
  return (
    <>
      <CaseHeader section="Evidence laboratory" />
      <div className="section-heading">
        <div>
          <Eyebrow>CHAIN OF CUSTODY</Eyebrow>
          <h2>Evidence review</h2>
          <p className="subtext">
            Examine each record to reveal its contents. Some follow-up clues
            have evidence prerequisites.
          </p>
        </div>
        <span className="monos" role="status" aria-live="polite" aria-atomic="true">
          {evidence.filter((e) => discovered.includes(e.id)).length} /{" "}
          {evidence.length} EXAMINED
        </span>
      </div>
      <div className="evidence-grid">
        {evidence.map((e, i) => {
          const open = discovered.includes(e.id),
            unlocked = (e.unlockEvidence ?? []).every((id) =>
              discovered.includes(id),
            );
          return (
            <article
              className={`evidence-card ${open ? "examined" : ""} ${!unlocked ? "sealed" : ""}`}
              key={e.id}
            >
              <div className="ev-top">
                <span>CASE RECORD / {String(i + 1).padStart(2, "0")}</span>
                <span>
                  {open ? "REVIEWED" : unlocked ? "SEALED" : "LOCKED"}
                </span>
              </div>
              <div className="ev-glyph">
                <FileSearch size={28} />
              </div>
              <h3>
                {open
                  ? e.name
                  : "Sealed evidence " + String(i + 1).padStart(2, "0")}
              </h3>
              <p>
                {open
                  ? e.description
                  : unlocked
                    ? "A sealed record is ready for examination."
                    : "Examine earlier records to unlock this follow-up clue."}
              </p>
              <button
                className={open ? "ghost" : "outline"}
                disabled={!unlocked || open}
                aria-label={
                  open
                    ? `Examined: ${e.name}`
                    : unlocked
                      ? `Examine item: sealed evidence ${String(i + 1).padStart(2, "0")}`
                      : `Prerequisite required: evidence ${String(i + 1).padStart(2, "0")} is locked`
                }
                onClick={() => discover(c.id, e.id)}
              >
                {open ? (
                  <>
                    <Check size={14} /> Examined
                  </>
                ) : unlocked ? (
                  <>
                    Examine item <ArrowRight size={14} />
                  </>
                ) : (
                  <>Prerequisite required</>
                )}
              </button>
            </article>
          );
        })}
      </div>
      <div className="callout">
        <Lightbulb size={17} />
        <p>
          <b>Investigation tip</b> Compare source timestamps with the event log.
          A direct connection alone does not establish what happened.
        </p>
      </div>
    </>
  );
}
function Matrix() {
  const c = getCases().find(
      (x) => x.id === (useParams().id ?? useGame.getState().active),
    )!,
    [k, setK] = useState(2),
    [weighted, setWeighted] = useState(false),
    [directed, setDirected] = useState(c.directed ?? false),
    [compareId, setCompareId] = useState(""),
    [linearResult, setLinearResult] = useState("");
  const discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    revealedRelationships = useGame(
      (s) => s.revealedRelationships[c.id] ?? EMPTY_IDS,
    ),
    selection = useGame((s) => s.matrixSelection[c.id] ?? EMPTY_IDS),
    setMatrixSelection = useGame((s) => s.setMatrixSelection);
  const graphNodes = c.entities.filter(
      (e) =>
        !["Evidence", "Document", "Object", "Message"].includes(e.type) ||
        discovered.includes(e.id),
    ),
    visibleIds = new Set(graphNodes.map((e) => e.id)),
    graphEdges = c.links.filter(
      (e) =>
        visibleIds.has(e.source) &&
        visibleIds.has(e.target) &&
        (!e.sourceEvidence?.length ||
          e.sourceEvidence.every((id) => discovered.includes(id)) ||
          revealedRelationships.includes(e.id)),
    ),
    ids = graphNodes.map((e) => e.id);
  const m = useMemo(
      () => adjacency(ids, graphEdges, weighted, directed),
      [ids, graphEdges, weighted, directed, c],
    ),
    mk = useMemo(() => power(m, k), [m, k]);
  const hasDirectionOverride = graphEdges.some(
      (edge) => typeof edge.directed === "boolean",
    ),
    effectiveDirected = graphEdges.some((edge) => edge.directed ?? directed),
    metrics = degreeMetrics(m, effectiveDirected),
    high = weighted
      ? effectiveDirected
        ? metrics.outStrength!
        : metrics.strength!
      : effectiveDirected
        ? metrics.outDegree!
        : metrics.degree,
    metricLabel = weighted
      ? effectiveDirected
        ? "OUT / IN STRENGTH"
        : "WEIGHTED STRENGTH"
      : effectiveDirected
        ? "OUT / IN DEGREE"
        : "BINARY DEGREE";
  const centrality = effectiveDirected
      ? incomingEigenvectorCentrality(m)
      : eigenvectorCentrality(m),
    reachable = reachabilityMatrix(m),
    reachCount = reachable.reduce(
      (sum, row) => sum + row.filter(Boolean).length,
      0,
    );
  const evidenceIds = graphNodes
      .filter((e) =>
        ["Evidence", "Document", "Object", "Message"].includes(e.type),
      )
      .map((e) => e.id),
    suspectIds = graphNodes
      .filter((e) => e.type === "Suspect")
      .map((e) => e.id),
    incidence = evidenceIncidence(evidenceIds, suspectIds, graphEdges, true);
  const beforeNodes = graphNodes.filter((e) => e.id !== compareId),
    beforeIds = new Set(beforeNodes.map((e) => e.id)),
    beforeEdges = graphEdges.filter(
      (e) =>
        !e.sourceEvidence?.includes(compareId) &&
        beforeIds.has(e.source) &&
        beforeIds.has(e.target),
    ),
    before = adjacency(
      beforeNodes.map((e) => e.id),
      beforeEdges,
      weighted,
      directed,
    ),
    beforeIndex = new Map(beforeNodes.map((e, i) => [e.id, i] as const)),
    alignedBefore = graphNodes.map((row) =>
      graphNodes.map((col) => {
        const i = beforeIndex.get(row.id),
          j = beforeIndex.get(col.id);
        return i === undefined || j === undefined ? 0 : before[i][j];
      }),
    ),
    delta = compareId ? matrixDifference(alignedBefore, m) : null;
  const selectedRow = ids.indexOf(selection[0] ?? ""),
    selectedCol = ids.indexOf(selection[1] ?? ""),
    prev =
      selectedRow >= 0 && selectedCol >= 0 && k > 0 ? power(m, k - 1) : null,
    terms =
      prev && selectedRow >= 0 && selectedCol >= 0
        ? ids.map(
            (_, index) =>
              `${prev[selectedRow][index]} × ${m[index][selectedCol]}`,
          )
        : [];
  const ranked = graphNodes
    .map((entity, i) => ({ entity, i, score: centrality.scores[i] }))
    .sort((a, b) => b.score - a.score);
  function selectCell(i: number, j: number) {
    setMatrixSelection(c.id, [ids[i], ids[j]]);
  }
  function classify() {
    try {
      const solved = classifyLinearSystem(m, Array(m.length).fill(1)),
        elimination = gaussianElimination(m),
        solution =
          solved.kind === "unique"
            ? " · solution [" +
              solved.solution.map((value) => value.toFixed(3)).join(", ") +
              "]"
            : "";
      setLinearResult(
        solved.kind.toUpperCase() +
          " · rank " +
          elimination.rank +
          " · pivots " +
          elimination.pivots.length +
          solution,
      );
    } catch (error) {
      setLinearResult(
        error instanceof Error
          ? error.message
          : "Could not classify this system.",
      );
    }
  }
  return (
    <>
      <CaseHeader section="Matrix intelligence" />
      <div className="section-heading">
        <div>
          <Eyebrow>COMPUTATIONAL ANALYSIS</Eyebrow>
          <h2>Matrix intelligence</h2>
          <p className="subtext">
            Derived from the currently visible, evidence-supported network.
            Select a cell to highlight its entities on the board.
          </p>
        </div>
        <div className="view-toggle">
          <button
            className={!weighted ? "chosen" : ""}
            onClick={() => setWeighted(false)}
          >
            BINARY
          </button>
          <button
            className={weighted ? "chosen" : ""}
            onClick={() => setWeighted(true)}
          >
            WEIGHTED
          </button>
          <button
            className={directed ? "chosen" : ""}
            onClick={() => setDirected(!directed)}
            aria-label="Directed default relationship direction"
            title="Changes the default for relationships without an explicit direction"
          >
            DIRECTED DEFAULT
          </button>
        </div>
        <button
          className="ghost"
          onClick={() =>
            saveCsv(`${c.id}-adjacency.csv`, [
              ["Entity", ...graphNodes.map((e) => e.name)],
              ...m.map((row, i) => [graphNodes[i].name, ...row]),
            ])
          }
        >
          <Download size={14} /> Export CSV
        </button>
      </div>
      <div className="math-grid">
        <div className="math-card wide">
          <div className="math-card-head">
            <div>
              <span className="math-kicker">01 / RELATIONSHIP MATRIX</span>
              <h3>Adjacency matrix A</h3>
            </div>
            <span className="monos">
              {m.length} × {m.length}
            </span>
          </div>
          <p>
            Rows and columns follow the stable entity order below.{" "}
            {weighted
              ? "Weights sum fictional relationship strengths."
              : "Binary mode collapses parallel relationships to one edge."}{" "}
            {hasDirectionOverride
              ? "Relationship directions can override this default; directed edges keep their orientation and undirected edges are mirrored."
              : directed
                ? "Directed mode preserves source-to-target orientation."
                : "Undirected mode mirrors each relationship."}
          </p>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Scrollable adjacency matrix">
            <table className="matrix">
              <caption className="sr-only">
                Adjacency matrix A. Row and column headings identify each entity.
              </caption>
              <thead>
                <tr>
                  <th scope="col"></th>
                  {graphNodes.map((e, i) => (
                    <th key={e.id} scope="col" title={e.name}>
                      {String(i + 1).padStart(2, "0")}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {m.map((row, i) => (
                  <tr key={ids[i]}>
                    <th scope="row" title={graphNodes[i].name}>
                      {String(i + 1).padStart(2, "0")}
                    </th>
                    {row.map((value, j) => (
                      <td
                        key={ids[j]}
                        className={`${value ? "filled" : ""} ${selection[0] === ids[i] && selection[1] === ids[j] ? "selected-cell" : ""}`}
                      >
                        <button
                          aria-label={`Select ${graphNodes[i].name} to ${graphNodes[j].name}: ${value}`}
                          title={`${graphNodes[i].name} → ${graphNodes[j].name}`}
                          onClick={() => selectCell(i, j)}
                        >
                          {value || "·"}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="matrix-key">
            {graphNodes.map((e, i) => (
              <span key={e.id}>
                <b>{String(i + 1).padStart(2, "0")}</b> {e.name}
              </span>
            ))}
          </div>
        </div>
        <div className="math-card">
          <div className="math-card-head">
            <div>
              <span className="math-kicker">02 / EXACT-LENGTH WALKS</span>
              <h3>
                Matrix power A<sup>{k}</sup>
              </h3>
            </div>
            <select
              aria-label="Choose matrix power exponent"
              value={k}
              onChange={(e) => setK(+e.target.value)}
            >
              {Array.from({ length: 9 }, (_, n) => (
                <option key={n} value={n}>
                  A^{n}
                </option>
              ))}
            </select>
          </div>
          <p>
            Aᵏ[i,j] counts walks of exactly k edges, not necessarily simple
            paths. Weighted entries are total walk weights.
          </p>
          <div className="matrix-wrap powered" tabIndex={0} role="region" aria-label="Scrollable path count matrix">
            <table className="matrix">
              <caption className="sr-only">
                Matrix power A to the power {k}. Row and column headings identify each entity.
              </caption>
              <thead>
                <tr>
                  <th scope="col"></th>
                  {graphNodes.map((entity) => (
                    <th key={entity.id} scope="col" title={entity.name}>
                      {entity.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {mk.map((row, i) => (
                  <tr key={i}>
                    <th scope="row" title={graphNodes[i].name}>
                      {graphNodes[i].name}
                    </th>
                    {row.map((value, j) => (
                      <td
                        key={j}
                        className={`${value ? "filled" : ""} ${selection[0] === ids[i] && selection[1] === ids[j] ? "selected-cell" : ""}`}
                      >
                        <button
                          aria-label={`Select power entry ${graphNodes[i].name} to ${graphNodes[j].name}: ${value}`}
                          onClick={() => selectCell(i, j)}
                        >
                          {value || "·"}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="math-result">
            <b>{mk.flat().reduce((sum, value) => sum + value, 0)}</b>
            <span>
              TOTAL {weighted ? "WALK WEIGHT" : "WALKS"} OF LENGTH {k}
            </span>
          </div>
          {selection.length === 2 &&
            selectedRow >= 0 &&
            selectedCol >= 0 &&
            k > 0 && (
              <div className="matrix-explanation">
                <b>
                  {ids[selectedRow]} → {ids[selectedCol]}
                </b>
                <p>
                  A^{k}[i,j] = Σₖ A^{k - 1}[i,k] × A[k,j].
                </p>
                <code>
                  {terms.join(" + ")} = {mk[selectedRow][selectedCol]}
                </code>
                <p>
                  Selected entities are highlighted on the Investigation Board.
                </p>
              </div>
            )}
        </div>
        <div className="math-card">
          <div className="math-card-head">
            <div>
              <span className="math-kicker">03 / NETWORK STRUCTURE</span>
              <h3>Degree & centrality</h3>
            </div>
            <GitBranch size={17} />
          </div>
          <p>
            Degree and strength count connections. Eigenvector centrality
            measures structural influence within this graph; it is not evidence
            of guilt.
          </p>
          <div className="math-kicker">
            {metricLabel} · {effectiveDirected ? "INCOMING EIGENVECTOR" : "EIGENVECTOR"}
          </div>
          <div className="rank-list" tabIndex={0} role="region" aria-label="Scrollable entity centrality rankings">
            {ranked.map(({ entity, i }, position) => (
              <div key={entity.id}>
                <span className="rank-num">
                  {String(position + 1).padStart(2, "0")}
                </span>
                <span>{entity.name}</span>
                <b title={`Centrality ${centrality.scores[i].toFixed(4)}`}>
                  {weighted ? String(high[i].toFixed(2)) : String(high[i])} ·{" "}
                  {centrality.scores[i].toFixed(3)}
                </b>
              </div>
            ))}
          </div>
          <div className="stat-strip">
            <span>
              <b>{components(ids, graphEdges).length}</b> COMPONENTS
            </span>
            <span>
              <b>{rank(m)}</b> MATRIX RANK
            </span>
            <span>
              <b>{determinant(m).toFixed(2)}</b> DET(A)
            </span>
            <span>
              <b>{effectiveDirected ? strongComponents(ids, graphEdges, directed).length : "—"}</b>{" "}
              STRONG COMPONENTS
            </span>
            <span>
              <b>{reachCount}</b> REACHABLE PAIRS
            </span>
          </div>
          <p className="math-kicker">
            POWER ITERATION{" "}
            {centrality.converged ? "CONVERGED" : "NOT CONVERGED"} · λ=
            {centrality.eigenvalue.toFixed(4)} · RESIDUAL{" "}
            {centrality.residual.toExponential(2)}
          </p>
          <button className="outline" onClick={classify}>
            Classify A·x = 1
          </button>
          {linearResult && <p role="status">{linearResult}</p>}
          <details>
            <summary>Inverse and row reduction</summary>
            {(() => {
              try {
                const result = inverse(m);
                return (
                  <>
                    <p>
                      A is invertible. Gauss–Jordan elimination produced A⁻¹.
                    </p>
                    <div className="matrix-wrap powered" tabIndex={0} role="region" aria-label="Scrollable inverse matrix">
                      <table className="matrix">
                        <caption className="sr-only">
                          Inverse matrix A to the power minus one, in the current entity order.
                        </caption>
                        <thead>
                          <tr>
                            <th scope="col"></th>
                            {graphNodes.map((entity) => (
                              <th key={entity.id} scope="col" title={entity.name}>
                                {entity.name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {result.map((row, i) => (
                            <tr key={i}>
                              <th scope="row" title={graphNodes[i].name}>
                                {graphNodes[i].name}
                              </th>
                              {row.map((value, j) => (
                                <td key={j}>{Number(value.toFixed(3))}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              } catch {
                return (
                  <p>A is singular; no inverse exists. Rank is {rank(m)}.</p>
                );
              }
            })()}
            <p>
              Gaussian elimination pivot columns:{" "}
              {gaussianElimination(m)
                .pivots.map((x) => x + 1)
                .join(", ") || "none"}
              .
            </p>
            <div className="matrix-wrap powered" tabIndex={0} role="region" aria-label="Scrollable reduced row echelon matrix">
              <table className="matrix">
                <caption className="sr-only">
                  Reduced row-echelon form of the adjacency matrix, in the current entity order.
                </caption>
                <thead>
                  <tr>
                    <th scope="col"></th>
                    {graphNodes.map((entity) => (
                      <th key={entity.id} scope="col" title={entity.name}>
                        {entity.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {gaussianElimination(m).matrix.map((row, i) => (
                    <tr key={i}>
                      <th scope="row" title={graphNodes[i].name}>
                        {graphNodes[i].name}
                      </th>
                      {row.map((value, j) => (
                        <td key={j}>{Number(value.toFixed(3))}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </div>
        <div className="math-card">
          <div className="math-card-head">
            <div>
              <span className="math-kicker">04 / EVIDENCE INCIDENCE</span>
              <h3>Records × suspects</h3>
            </div>
          </div>
          <p>
            1 means a visible relationship connects a discovered record to a
            suspect; −1 marks a relationship labeled as a contradiction.
          </p>
          <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Scrollable evidence incidence matrix">
            <table className="matrix">
              <caption className="sr-only">
                Evidence incidence matrix. Rows are discovered records; columns are suspects.
              </caption>
              <thead>
                <tr>
                  <th scope="col"></th>
                  {suspectIds.map((id) => (
                    <th
                      key={id}
                      scope="col"
                      title={graphNodes.find((e) => e.id === id)?.name}
                    >
                      {id}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {incidence.map((row, i) => (
                  <tr key={evidenceIds[i]}>
                    <th
                      scope="row"
                      title={
                        graphNodes.find((e) => e.id === evidenceIds[i])?.name
                      }
                    >
                      {evidenceIds[i]}
                    </th>
                    {row.map((value, j) => (
                      <td key={suspectIds[j]} className={value ? "filled" : ""}>
                        {value || "·"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="math-kicker">
            {evidenceIds.length} DISCOVERED RECORDS · {suspectIds.length}{" "}
            SUSPECTS
          </p>
        </div>
        <div className="math-card wide">
          <div className="math-card-head">
            <div>
              <span className="math-kicker">05 / BEFORE AND AFTER</span>
              <h3>Evidence delta</h3>
            </div>
            <select
              aria-label="Compare before and after a discovered evidence record"
              value={compareId}
              onChange={(e) => setCompareId(e.target.value)}
            >
              <option value="">Select examined evidence…</option>
              {evidenceIds.map((id) => (
                <option key={id} value={id}>
                  {graphNodes.find((x) => x.id === id)?.name}
                </option>
              ))}
            </select>
          </div>
          <p>
            Compare the current matrix with a baseline that removes this record
            and relationships supported by it. ΔA = A after − A before; totals
            report the absolute entry changes.
          </p>
          {delta && (
            <>
              <div className="matrix-result">
                <b>
                  {delta
                    .flat()
                    .reduce((sum, value) => sum + Math.abs(value), 0)}{" "}
                  changed entry units
                </b>
                <span>Highlighted case record: {compareId}</span>
              </div>
              <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Scrollable evidence comparison matrix">
                <table className="matrix">
                  <caption className="sr-only">
                    Evidence delta matrix after removing {compareId}, aligned to the current entity order.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col"></th>
                      {graphNodes.map((entity) => (
                        <th key={entity.id} scope="col" title={entity.name}>
                          {entity.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {delta.map((row, i) => (
                      <tr key={ids[i]}>
                        <th scope="row" title={graphNodes[i].name}>
                          {graphNodes[i].name}
                        </th>
                        {row.map((value, j) => (
                          <td className={value ? "filled" : ""} key={ids[j]}>
                            {value > 0 ? "+" : ""}
                            {value || "·"}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="callout teal">
        <Atom size={17} />
        <p>
          <b>Interpretation</b> These calculations describe a fictional evidence
          graph. Connectivity and centrality organize leads; neither proves
          responsibility.
        </p>
      </div>
    </>
  );
}
function Timeline() {
  const c = getCases().find(
    (x) => x.id === (useParams().id ?? useGame.getState().active),
  )!;
  const [suspectFilter, setSuspectFilter] = useState("All"),
    [locationFilter, setLocationFilter] = useState("All");
  const savedOrder = useGame((s) => s.timelineOrder[c.id] ?? EMPTY_IDS),
    setOrder = useGame((s) => s.setTimelineOrder),
    discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    canonical = c.events.map((e) => e.id),
    validSaved =
      savedOrder.length === canonical.length &&
      new Set(savedOrder).size === canonical.length &&
      savedOrder.every((id) => canonical.includes(id)),
    order = validSaved ? savedOrder : [...canonical].reverse();
  const suspects = c.entities.filter((e) => e.type === "Suspect"),
    locations = c.entities.filter((e) => e.type === "Location");
  const eventVisible = (event: CaseEvent) =>
    (event.requiresEvidence ?? []).every((id) => discovered.includes(id));
  const eventDetailsVisible = (event: CaseEvent) =>
    (event.sourceEvidence ?? []).every((id) => discovered.includes(id));
  const visibleEvents = order
    .map((id) => c.events.find((e) => e.id === id))
    .filter((event): event is CaseEvent =>
      Boolean(event && eventVisible(event)),
    )
    .filter(
      (event) =>
        suspectFilter === "All" ||
        (eventDetailsVisible(event) &&
          (event.person === suspectFilter ||
            (!event.person &&
              (event.title + " " + event.description).includes(suspectFilter)))),
    )
    .filter(
      (event) =>
        locationFilter === "All" ||
        (eventDetailsVisible(event) &&
          (event.location === locationFilter ||
            (!event.location &&
              (event.title + " " + event.description).includes(locationFilter)))),
    );
  const constraints = c.events.flatMap((event) => [
    ...(event.before ?? []).map((id) => [event.id, id] as const),
    ...(event.after ?? []).map((id) => [id, event.id] as const),
  ]);
  if (!constraints.length)
    for (let i = 0; i < canonical.length; i++)
      for (let j = i + 1; j < canonical.length; j++)
        constraints.push([canonical[i], canonical[j]]);
  const positions = new Map(order.map((id, i) => [id, i] as const)),
    violations = constraints.filter(
      ([a, b]) => (positions.get(a) ?? -1) > (positions.get(b) ?? -1),
    ).length;
  function move(eventId: string, delta: number) {
    const visibleIds = visibleEvents.map((event) => event.id),
      visibleIndex = visibleIds.indexOf(eventId),
      targetId = visibleIds[visibleIndex + delta],
      next = [...order],
      i = next.indexOf(eventId),
      j = next.indexOf(targetId);
    if (i < 0 || j < 0) return;
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(c.id, next);
  }
  return (
    <>
      <CaseHeader section="Timeline reconstruction" />
      <div className="section-heading">
        <div>
          <Eyebrow>EVENT SEQUENCE · LOCAL TIME</Eyebrow>
          <h2>Reconstruct the night</h2>
          <p className="subtext">
            Use evidence-backed ordering constraints. A case may allow several
            valid timelines.
          </p>
        </div>
        <div className="timeline-filters">
          <label>
            PERSON
            <select
              value={suspectFilter}
              onChange={(e) => setSuspectFilter(e.target.value)}
            >
              <option>All</option>
              {suspects.map((e) => (
                <option key={e.id}>{e.name}</option>
              ))}
            </select>
          </label>
          <label>
            LOCATION
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
            >
              <option>All</option>
              {locations.map((e) => (
                <option key={e.id}>{e.name}</option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="timeline">
        {visibleEvents.map((event, i) => {
          const supported = (event.sourceEvidence ?? []).filter((id) =>
              discovered.includes(id),
            ),
            isExamined = discovered.includes(event.id);
          return (
            <article
              className={`time-row ${event.status === "disputed" ? "disputed" : ""}`}
              key={event.id}
            >
              <div className="time-stamp">
                {event.time}
                <small>CASE TIME</small>
              </div>
              <div className="time-dot" />
              <div className="time-content">
                <span>
                  EVENT / {String(i + 1).padStart(2, "0")} ·{" "}
                  {event.status?.toUpperCase() ?? "UNASSESSED"}
                </span>
                <h3>{event.title}</h3>
                <p>
                  {(event.sourceEvidence ?? []).every((id) =>
                    discovered.includes(id),
                  )
                    ? event.description
                    : "Supporting record is sealed until its cited evidence is examined."}
                </p>
                {eventDetailsVisible(event) && event.person && (
                  <small>PERSON: {event.person}</small>
                )}
                {eventDetailsVisible(event) && event.location && (
                  <small> · LOCATION: {event.location}</small>
                )}
                {Boolean(event.sourceEvidence?.length) && (
                  <div className="timeline-citations">
                    {supported.length ? (
                      supported.map((id) => (
                        <span key={id}>
                          SOURCE:{" "}
                          {c.entities.find((e) => e.id === id)?.name ?? id}
                        </span>
                      ))
                    ) : (
                      <span>
                        SUPPORTING RECORD SEALED · EXAMINE IT IN THE EVIDENCE
                        LAB
                      </span>
                    )}
                  </div>
                )}
                {constraints.some(
                  ([a, b]) => a === event.id || b === event.id,
                ) && (
                  <small className="constraint-note">
                    ORDERED RELATIVE TO{" "}
                    {
                      constraints.filter(
                        ([a, b]) => a === event.id || b === event.id,
                      ).length
                    }{" "}
                    OTHER EVENT(S)
                  </small>
                )}
              </div>
              <div className="time-actions">
                <button
                  className="ghost"
                  title="Move earlier"
                  aria-label={`Move ${event.title} earlier`}
                  disabled={i === 0}
                  onClick={() => move(event.id, -1)}
                >
                  ↑
                </button>
                <button
                  className="ghost"
                  title="Move later"
                  aria-label={`Move ${event.title} later`}
                  disabled={i === visibleEvents.length - 1}
                  onClick={() => move(event.id, 1)}
                >
                  ↓
                </button>
                <button
                  className="ghost"
                  onClick={() => useGame.getState().discover(c.id, event.id)}
                >
                  {isExamined ? (
                    <>
                      <Check size={14} /> Examined
                    </>
                  ) : (
                    <>Examine</>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <div className={`callout ${violations ? "" : "teal"}`}>
        <Timer size={17} />
        <p>
          <b>
            {violations
              ? `${violations} ordering constraint(s) contradicted`
              : "Timeline constraints satisfied"}
          </b>{" "}
          Reorder events to respect authored before/after relationships.{" "}
          {constraints.length} constraint(s) are scored from the final order;
          examination records are saved independently.
        </p>
      </div>
    </>
  );
}
function Interrogation() {
  const c = getCases().find(
    (x) => x.id === (useParams().id ?? useGame.getState().active),
  )!;
  const [cur, setCur] = useState(0),
    [evidenceChoice, setEvidenceChoice] = useState(""),
    [message, setMessage] = useState("");
  const people = [...new Set(c.interviews.map((x) => x.person))],
    person = people[cur] ?? people[0] ?? "No interview subjects";
  const discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    asked = useGame((s) => s.askedDialogues[c.id] ?? EMPTY_IDS),
    presented = useGame((s) => s.presentedEvidence[c.id] ?? EMPTY_IDS),
    revealedRelationships = useGame(
      (s) => s.revealedRelationships[c.id] ?? EMPTY_IDS,
    ),
    challengeCompleted = useGame((s) => s.challengeCompleted[c.id] ?? false);
  const askDialogue = useGame((s) => s.askDialogue),
    presentEvidence = useGame((s) => s.presentEvidence),
    discover = useGame((s) => s.discover),
    note = useGame((s) => s.note);
  const evidence = c.entities.filter(
    (e) =>
      ["Evidence", "Document", "Object", "Message"].includes(e.type) &&
      discovered.includes(e.id),
  );
  const rows = c.interviews.filter((x) => x.person === person);
  const dialogueId = (q: InterviewQuestion) =>
    q.id ?? `${c.id}:${c.interviews.indexOf(q)}:${q.person}`;
  const availability = (q: InterviewQuestion) =>
    dialogueAvailability(q, {
      discovered,
      asked,
      presentedEvidence: presented,
      revealedRelationships,
      challengeCompleted,
    });
  const allowed = (q: InterviewQuestion) => availability(q).available;
  const askedRows = asked
    .map((id) => c.interviews.find((q) => dialogueId(q) === id))
    .filter((q): q is InterviewQuestion => Boolean(q));
  function ask(q: InterviewQuestion) {
    const id = dialogueId(q);
    if (!allowed(q) || asked.includes(id)) return;
    askDialogue(c.id, id);
    (q.revealsEvidence ?? []).forEach((eid) => discover(c.id, eid));
    (q.revealsRelationships ?? []).forEach((id) =>
      useGame.getState().revealRelationship(c.id, id),
    );
    setMessage(
      q.revealsEvidence?.length
        ? "Statement recorded. A new case record was added to the evidence file."
        : "Statement recorded in the persistent transcript.",
    );
  }
  function present() {
    if (!evidenceChoice || !evidence.some((e) => e.id === evidenceChoice))
      return;
    presentEvidence(c.id, evidenceChoice, person);
    setMessage(
      `Presented ${evidence.find((e) => e.id === evidenceChoice)?.name} during questioning.`,
    );
    setEvidenceChoice("");
  }
  return (
    <>
      <CaseHeader section="Interrogation room" />
      <div className="interview-layout">
        <aside className="witness-list">
          <Eyebrow>PERSONS OF INTEREST</Eyebrow>
          {people.map((p, i) => (
            <button
              className={i === cur ? "chosen" : ""}
              onClick={() => setCur(i)}
              key={p}
            >
              <span className="avatar small-avatar">
                {p
                  .split(" ")
                  .map((x) => x[0])
                  .join("")}
              </span>
              <span>
                <b>{p}</b>
                <small>
                  {c.entities.find((e) => e.name === p)?.type.toUpperCase() ??
                    "CASE PERSONNEL"}
                </small>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </aside>
        <section className="interview-main">
          <div className="room-head">
            <span>
              RECORDED INTERVIEW · TRANSCRIPT {String(cur + 1).padStart(2, "0")}
            </span>
            <span className="live">
              <i /> LOCAL TRANSCRIPT
            </span>
          </div>
          <div className="interview-person">
            <div className="portrait">
              <Users size={35} />
            </div>
            <div>
              <span>SUBJECT / {String(cur + 1).padStart(2, "0")}</span>
              <h2>{person}</h2>
              <p>Fictional case interview · responses persist with this case</p>
            </div>
          </div>
          <div className="present-evidence">
            <label className="form-label">
              PRESENT EXAMINED EVIDENCE
              <select
                value={evidenceChoice}
                onChange={(e) => setEvidenceChoice(e.target.value)}
              >
                <option value="">Select an examined record…</option>
                {evidence.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="outline"
              disabled={!evidenceChoice}
              onClick={present}
            >
              Present evidence
            </button>
            <span className="monos">{presented.length} RECORDS PRESENTED</span>
          </div>
          {rows.map((r, i) => {
            const id = dialogueId(r),
              isAsked = asked.includes(id),
              isAllowed = allowed(r);
            const lockReason = availability(r).reason ?? "This response is sealed.";
            return (
              <article
                className={`qa ${isAllowed ? "" : "locked"}`}
                key={id}
                aria-label={`Interview question ${i + 1}: ${isAsked ? "completed" : isAllowed ? r.requiresEvidence?.length || r.requiresDialogue?.length || r.requiresChallenge ? "available" : "new" : "locked"}`}
              >
                <span>
                  {isAsked
                    ? "COMPLETED QUESTION"
                    : isAllowed
                      ? r.requiresEvidence?.length ||
                        r.requiresDialogue?.length ||
                        r.requiresRelationships?.length ||
                        r.requiresChallenge ||
                        r.presentEvidence
                        ? "AVAILABLE FOLLOW-UP"
                        : "NEW QUESTION"
                      : "LOCKED FOLLOW-UP"}
                </span>
                {isAllowed ? (
                  <>
                    <h3>{r.question}</h3>
                    {isAsked ? (
                      <>
                        <div className="answer">
                          <span>{person.toUpperCase()}</span>
                          <p>{r.answer}</p>
                        </div>
                        {r.contradicts?.some((id) =>
                          discovered.includes(id),
                        ) && (
                          <div className="contradiction-note">
                            RECORD CONTRADICTION ·{" "}
                            {r.contradicts
                              .filter((id) => discovered.includes(id))
                              .map(
                                (id) =>
                                  c.entities.find((e) => e.id === id)?.name,
                              )
                              .filter(Boolean)
                              .join(" · ")}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="answer">
                        <span>RESPONSE SEALED</span>
                        <p>
                          Ask the question to add its authored response to the
                          transcript.
                        </p>
                      </div>
                    )}
                    {isAsked ? (
                      <button
                        className="ghost"
                        onClick={() => {
                          note(
                            `${c.id}:transcript:${id}`,
                            `${person}: ${r.question}\n${r.answer}`,
                          );
                          setMessage("Statement saved to the case notebook.");
                        }}
                      >
                        <BookOpen size={13} /> Log statement
                      </button>
                    ) : (
                      <button
                        className="ghost"
                        aria-label={`Ask question: ${r.question}`}
                        onClick={() => ask(r)}
                      >
                        <BookOpen size={13} /> Ask question
                      </button>
                    )}
                  </>
                ) : (
                  <div className="branch-lock">
                    <b>FOLLOW-UP SEALED</b>
                    <p>{lockReason}</p>
                  </div>
                )}
              </article>
            );
          })}
          <details className="transcript-history">
            <summary>
              Persistent transcript history · {askedRows.length} responses
            </summary>
            {askedRows.map((q) => (
              <div className="history-row" key={dialogueId(q)}>
                <b>{q.person}</b>
                <p>{q.question}</p>
                <p>{q.answer}</p>
              </div>
            ))}
          </details>
          {message && (
            <p className="success-msg" role="status">
              {message}
            </p>
          )}
        </section>
      </div>
    </>
  );
}
function Verdict() {
  const c = getCases().find(
    (x) => x.id === (useParams().id ?? useGame.getState().active),
  )!;
  const mathAnswerKey = `${c.id}:math-answer`;
  const [suspect, setSuspect] = useState(""),
    [selected, setSelected] = useState<string[]>([]),
    [mathAnswer, setMathAnswer] = useState(
      () => useGame.getState().notes[mathAnswerKey] ?? "",
    ),
    [reconstruction, setReconstruction] = useState(""),
    [result, setResult] = useState<number | null>(null);
  const discovered = useGame((s) => s.discovered[c.id] ?? EMPTY_IDS),
    revealedRelationships = useGame(
      (s) => s.revealedRelationships[c.id] ?? EMPTY_IDS,
    ),
    complete = useGame((s) => s.complete),
    completeChallenge = useGame((s) => s.completeChallenge),
    challengeCompleted = useGame((s) => s.challengeCompleted[c.id] ?? false),
    note = useGame((s) => s.note);
  const visibleEvidence = c.entities.filter(
    (e) =>
      ["Evidence", "Document", "Object", "Message"].includes(e.type) &&
      discovered.includes(e.id),
  );
  const graphNodes = c.entities.filter(
      (e) =>
        !["Evidence", "Document", "Object", "Message"].includes(e.type) ||
        discovered.includes(e.id),
    ),
    nodeIds = graphNodes.map((e) => e.id),
    nodeSet = new Set(nodeIds);
  const graphEdges = c.links.filter(
    (e) =>
      nodeSet.has(e.source) &&
      nodeSet.has(e.target) &&
      (!e.sourceEvidence?.length ||
        e.sourceEvidence.every((id) => discovered.includes(id)) ||
        revealedRelationships.includes(e.id)),
  );
  const savedTimeline = useGame((s) => s.timelineOrder[c.id] ?? EMPTY_IDS),
    canonical = c.events.map((e) => e.id),
    savedTimelineValid =
      savedTimeline.length === canonical.length &&
      new Set(savedTimeline).size === canonical.length &&
      savedTimeline.every((id) => canonical.includes(id)),
    timeline = savedTimelineValid ? savedTimeline : [...canonical].reverse(),
    timelineIndex = new Map(timeline.map((id, i) => [id, i] as const));
  const authoredPairs = c.events.flatMap((event) => [
      ...(event.before ?? []).map((id) => [event.id, id] as const),
      ...(event.after ?? []).map((id) => [id, event.id] as const),
    ]),
    pairs = authoredPairs.length
      ? authoredPairs
      : canonical.flatMap((id, i) =>
          canonical.slice(i + 1).map((later) => [id, later] as const),
        );
  const correctPairs = pairs.filter(
    ([earlier, later]) =>
      (timelineIndex.get(earlier) ?? -1) < (timelineIndex.get(later) ?? -1),
  ).length;
  const timelinePts = pairs.length
    ? Math.round((correctPairs / pairs.length) * 20)
    : 20;
  const suspects = c.entities.filter((x) => x.type === "Suspect"),
    challenge = c.mathChallenge,
    challengeReady = challenge
      ? challengeIsUnlocked(challenge, discovered)
      : false;
  const expected = challenge
    ? evaluateChallenge(challenge, nodeIds, graphEdges, c.directed ?? false)
    : "";
  const mathCorrect = Boolean(
    challenge &&
      challengeReady &&
      mathAnswer.trim().toUpperCase() === expected.toUpperCase(),
  );
  function submit() {
    const correct = suspect === c.solution,
      required = c.solutionEvidence.length,
      correctEvidence = selected.filter((id) =>
        c.solutionEvidence.includes(id),
      ).length;
    const evidencePts = Math.round(
      Math.min(1, correctEvidence / Math.max(required, selected.length, 1)) *
        30,
    );
    if (mathCorrect) completeChallenge(c.id);
    const mathPts = mathCorrect ? 20 : 0;
    const score = (correct ? 30 : 0) + evidencePts + timelinePts + mathPts;
    setResult(score);
    complete(c.id, score);
    note(`${c.id}:reconstruction`, reconstruction);
  }
  const supported = selected.filter((id) => c.solutionEvidence.includes(id)),
    unsupported = selected.filter((id) => !c.solutionEvidence.includes(id));
  return (
    <>
      <CaseHeader section="Final verdict" />
      <div className="verdict-grid">
        <section className="verdict-form">
          <Eyebrow>SUBMIT DEDUCTION</Eyebrow>
          <h2>Make your case</h2>
          <p className="subtext">
            Score reflects the suspect, cited records, event order and this
            case’s authored mathematics task.
          </p>
          <label className="form-label">
            RESPONSIBLE CHARACTER
            <select
              value={suspect}
              onChange={(e) => setSuspect(e.target.value)}
            >
              <option value="">Select a suspect…</option>
              {suspects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
          <label className="form-label">
            SUPPORTING EVIDENCE <small>SELECT UP TO THREE</small>
          </label>
          <div className="check-list">
            {visibleEvidence.map((e) => (
              <label key={e.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(e.id)}
                  onChange={(x) =>
                    setSelected(
                      x.target.checked
                        ? [...selected, e.id].slice(-3)
                        : selected.filter((y) => y !== e.id),
                    )
                  }
                />
                <span>
                  <b>{e.name}</b>
                  <small>EXAMINED CASE RECORD</small>
                </span>
              </label>
            ))}
          </div>
          {challenge && (
            <div className="challenge-box">
              <span className="math-kicker">
                MATHEMATICAL INVESTIGATION · {challenge.kind.toUpperCase()}
              </span>
              <p>{challenge.question}</p>
              {challengeReady ? (
                <input
                  aria-label="Mathematical challenge answer"
                  value={mathAnswer}
                  onChange={(e) => {
                    setMathAnswer(e.target.value);
                    note(mathAnswerKey, e.target.value);
                  }}
                  placeholder="Enter your computed answer"
                />
              ) : (
                <small>
                  Examine the required case record to unlock this task.
                </small>
              )}
              {challengeReady && (
                <details className="challenge-hints">
                  <summary>Progressive mathematical hints</summary>
                  <p>{challengeHints(challenge.kind)[0]}</p>
                  <details>
                    <summary>Show the next hint</summary>
                    <p>{challengeHints(challenge.kind)[1]}</p>
                  </details>
                </details>
              )}
              {result !== null && challengeReady && (
                <p className={mathCorrect ? "math-feedback correct" : "math-feedback incorrect"} role={mathCorrect ? "status" : "alert"}>
                  {mathCorrect
                    ? "Correct mathematical result. This challenge is saved as complete."
                    : "That result does not match the visible case network. Review the matrix and hints before another submission."}
                </p>
              )}
              {challengeCompleted && (
                <small className="challenge-complete" role="status">
                  Correct mathematical analysis saved. A follow-up interview is available.
                </small>
              )}
            </div>
          )}
          <div className="score-line">
            <span>Timeline reconstruction</span>
            <b>
              {correctPairs} / {pairs.length} ordering constraints ·{" "}
              {timelinePts}/20
            </b>
          </div>
          <label className="form-label">
            RECONSTRUCTION
            <textarea
              value={reconstruction}
              onChange={(e) => setReconstruction(e.target.value)}
              placeholder="Explain the evidence chain and event order…"
            />
          </label>
          <button
            className="button primary"
            onClick={submit}
            disabled={!suspect}
          >
            Submit verdict <ArrowRight size={15} />
          </button>
        </section>
        <aside className="score-panel">
          <div className="score-seal">
            <Target size={26} />
          </div>
          <span>SCORING MODEL</span>
          <h3>100 points</h3>
          <div className="score-line">
            <span>Correct conclusion</span>
            <b>
              {result === null ? "30" : suspect === c.solution ? "30" : "0"}
            </b>
          </div>
          <div className="score-line">
            <span>Supporting evidence</span>
            <b>
              {result === null
                ? "30"
                : Math.round(
                    Math.min(
                      1,
                      supported.length /
                        Math.max(c.solutionEvidence.length, selected.length, 1),
                    ) * 30,
                  )}
            </b>
          </div>
          <div className="score-line">
            <span>Timeline reconstruction</span>
            <b>{result === null ? "20" : timelinePts}</b>
          </div>
          <div className="score-line">
            <span>Mathematical investigation</span>
            <b>
              {result === null
                ? "20"
                : mathAnswer.trim().toUpperCase() === expected.toUpperCase() &&
                    challengeReady
                  ? "20"
                  : "0"}
            </b>
          </div>
          {result !== null && (
            <div
              className={`verdict-result ${suspect === c.solution ? "correct" : "incorrect"}`}
            >
              <span>
                {suspect === c.solution
                  ? "CANONICAL SOLUTION MATCH"
                  : "DEDUCTION NEEDS REVISION"}
              </span>
              <b>
                {result}
                <small>/100</small>
              </b>
              <p>
                {suspect === c.solution
                  ? c.solutionExplanation
                  : `The authored conclusion is ${c.solution}. Compare access, timing and physical records; a relationship or centrality score alone does not establish responsibility.`}
              </p>
              <p>
                {supported.length} supporting record(s) matched the authored
                evidence chain.
                {unsupported.length
                  ? ` ${unsupported.length} selected record(s) do not support the canonical chain.`
                  : ""}{" "}
                Timeline constraints earned ${timelinePts}/20.{" "}
                {challenge ? `Expected math answer: ${expected}.` : ""}
              </p>
              <details>
                <summary>Reveal complete solution and motive</summary>
                <p>
                  {c.solutionExplanation} Motive: {c.motive}
                </p>
              </details>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
function Creator() {
  const navigate = useNavigate();
  const [saved, setSaved] = useState<CaseFile[]>(() =>
      readCaseList(CUSTOM_CASES_KEY),
    ),
    [drafts, setDrafts] = useState<CaseFile[]>(() =>
      readCaseList("crimematrix-case-drafts"),
    );
  const [draft, setDraft] = useState<CaseFile>(() => emptyCase()),
    [message, setMessage] = useState(""),
    [issues, setIssues] = useState<string[]>([]),
    [source, setSource] = useState("");
  useEffect(() => {
    const raw = sessionStorage.getItem("crimematrix-playtest-return");
    if (raw) {
      try {
        const saved = JSON.parse(raw);
        setDraft(saved.draft);
        setSource(saved.source ?? "");
        setMessage(
          "Returned from isolated playtest. Your editor state was restored.",
        );
      } catch {
        setMessage("The saved editor return state could not be restored.");
      }
      sessionStorage.removeItem("crimematrix-playtest-return");
    }
  }, []);
  const entities = draft.entities,
    caseLinks = draft.links,
    challenge = draft.mathChallenge!;
  const update = (changes: Partial<CaseFile>) =>
    setDraft((current) => ({ ...current, ...changes }));
  function changeEntityName(id: string, name: string) {
    const old = entities.find((e) => e.id === id)?.name ?? "";
    update({
      entities: entities.map((e) => (e.id === id ? { ...e, name } : e)),
      solution: draft.solution === old ? name : draft.solution,
      interviews: draft.interviews.map((q) =>
        q.person === old ? { ...q, person: name } : q,
      ),
    });
  }
  function persistList(key: string, rows: CaseFile[]) {
    localStorage.setItem(key, JSON.stringify(rows));
  }
  function showValidation() {
    const result = validateCaseData(draft);
    setIssues([...result.errors, ...result.warnings]);
    return result.valid;
  }
  function saveDraft() {
    try {
      const next = { ...draft, title: draft.title.trim() || "Untitled draft" };
      const rows = [...drafts.filter((x) => x.id !== next.id), next];
      persistList("crimematrix-case-drafts", rows);
      setDrafts(rows);
      setDraft(next);
      setSource("draft");
      const valid = showValidation();
      setMessage(
        valid
          ? "Draft saved locally. Structural checks pass; narrative solvability still needs playtesting."
          : "Draft saved locally with validation items to resolve.",
      );
    } catch {
      setMessage("Could not save this draft in browser storage.");
    }
  }
  function publish() {
    if (cases.some((item) => item.id === draft.id)) {
      setMessage(
        "Custom case IDs cannot replace a built-in case. Change the imported case ID first.",
      );
      return;
    }
    if (!showValidation()) {
      setMessage("Resolve the validation errors before publishing locally.");
      return;
    }
    try {
      const rows = [...saved.filter((x) => x.id !== draft.id), draft];
      persistList(CUSTOM_CASES_KEY, rows);
      setSaved(rows);
      setDrafts(drafts.filter((x) => x.id !== draft.id));
      persistList(
        "crimematrix-case-drafts",
        drafts.filter((x) => x.id !== draft.id),
      );
      setSource("published");
      setMessage("Case published to this browser’s archive.");
    } catch {
      setMessage(
        "Could not publish: browser storage may be full or unavailable.",
      );
    }
  }
  function load(value: string) {
    const parts = value.split("|"),
      kind = parts[0],
      id = parts.slice(1).join("|"),
      item =
        kind === "draft"
          ? drafts.find((x) => x.id === id)
          : saved.find((x) => x.id === id);
    if (item) {
      setDraft(JSON.parse(JSON.stringify(item)));
      setSource(kind);
      setMessage("Editing " + item.title + ".");
      setIssues([]);
    }
  }
  function duplicate() {
    const copy = {
      ...JSON.parse(JSON.stringify(draft)),
      id: newCaseId(),
      title: `${draft.title} (copy)`,
    } as CaseFile;
    setDraft(copy);
    setSource("");
    setIssues([]);
    setMessage("Duplicate created as an unsaved draft.");
  }
  function removeEntity(id: string) {
    const entity = entities.find((item) => item.id === id);
    if (!entity) return;
    const links = caseLinks.filter(
      (link) =>
        link.source === id ||
        link.target === id ||
        (link.sourceEvidence ?? []).includes(id),
    );
    const branches = draft.interviews.filter(
      (q) =>
        q.person === entity.name ||
        (q.requiresEvidence ?? []).includes(id) ||
        q.presentEvidence === id,
    ).length;
    const removedDialogueIds = new Set(
      draft.interviews
        .filter(
          (q) =>
            q.person === entity.name ||
            (q.requiresEvidence ?? []).includes(id) ||
            q.presentEvidence === id,
        )
        .map((q, index) => q.id ?? String(index)),
    );
    const events = draft.events.filter(
      (event) =>
        event.person === entity.name ||
        event.location === entity.name ||
        (event.sourceEvidence ?? []).includes(id) ||
        (event.requiresEvidence ?? []).includes(id),
    ).length;
    const unlocks = entities.filter((item) =>
      (item.unlockEvidence ?? []).includes(id),
    ).length;
    const summary =
      "Remove " +
      entity.name +
      "? This will remove " +
      links.length +
      " relationship(s), " +
      branches +
      " dependent interview branch(es), and " +
      events +
      " related timeline event(s); " +
      unlocks +
      " clue prerequisite(s) will be detached. Canonical solution and challenge references will also be cleared.";
    if (!window.confirm(summary)) return;
    const clean = (values: string[] | undefined) =>
      values?.filter((value) => value !== id);
    const retainedLinks = caseLinks
      .map((link) => ({ ...link, sourceEvidence: clean(link.sourceEvidence) }))
      .filter(
        (link) =>
          link.source !== id &&
          link.target !== id &&
          !(
            (caseLinks.find((old) => old.id === link.id)?.sourceEvidence
              ?.length ?? 0) > 0 && (link.sourceEvidence?.length ?? 0) === 0
          ),
      );
    const removedLinkIds = new Set(
      caseLinks
        .filter((link) => !retainedLinks.some((keep) => keep.id === link.id))
        .map((link) => link.id),
    );
    update({
      entities: entities
        .filter((item) => item.id !== id)
        .map((item) => ({
          ...item,
          unlockEvidence: clean(item.unlockEvidence),
        })),
      links: retainedLinks,
      solution: draft.solution === entity.name ? "" : draft.solution,
      solutionEvidence: draft.solutionEvidence.filter((value) => value !== id),
      interviews: draft.interviews
        .filter(
          (q) =>
            q.person !== entity.name &&
            !(q.requiresEvidence ?? []).includes(id) &&
            q.presentEvidence !== id,
        )
        .map((q) => ({
          ...q,
          requiresEvidence: clean(q.requiresEvidence),
          requiresDialogue: (q.requiresDialogue ?? []).filter(
            (dialogueId) => !removedDialogueIds.has(dialogueId),
          ),
          revealsEvidence: clean(q.revealsEvidence),
          revealsRelationships: (q.revealsRelationships ?? []).filter(
            (linkId) => !removedLinkIds.has(linkId),
          ),
          requiresRelationships: (q.requiresRelationships ?? []).filter(
            (linkId) => !removedLinkIds.has(linkId),
          ),
          contradicts: clean(q.contradicts),
        })),
      events: draft.events
        .filter((event) => !(event.requiresEvidence ?? []).includes(id))
        .map((event) => ({
          ...event,
          person: event.person === entity.name ? undefined : event.person,
          location: event.location === entity.name ? undefined : event.location,
          sourceEvidence: clean(event.sourceEvidence),
          requiresEvidence: clean(event.requiresEvidence),
        })),
      mathChallenge: {
        ...challenge,
        source: challenge.source === id ? undefined : challenge.source,
        target: challenge.target === id ? undefined : challenge.target,
        requiresEvidence: clean(challenge.requiresEvidence),
      },
    });
    setMessage(
      "Entity removed after explicit confirmation. Review the detached references and update the canonical explanation before publishing.",
    );
  }
  function renameEntity(oldId: string, newId: string) {
    const id = newId.trim();
    if (!id || id === oldId) return;
    if (entities.some((x) => x.id === id)) {
      setMessage(`ID ${id} already exists.`);
      return;
    }
    const map = (xs: string[] | undefined) =>
      xs?.map((x) => (x === oldId ? id : x));
    update({
      entities: entities.map((e) =>
        e.id === oldId
          ? { ...e, id, unlockEvidence: map(e.unlockEvidence) }
          : e,
      ),
      links: caseLinks.map((e) => ({
        ...e,
        source: e.source === oldId ? id : e.source,
        target: e.target === oldId ? id : e.target,
        sourceEvidence: map(e.sourceEvidence),
      })),
      solutionEvidence: draft.solutionEvidence.map((x) =>
        x === oldId ? id : x,
      ),
      interviews: draft.interviews.map((q) => ({
        ...q,
        requiresEvidence: map(q.requiresEvidence),
        revealsEvidence: map(q.revealsEvidence),
        revealsRelationships: map(q.revealsRelationships),
        requiresRelationships: map(q.requiresRelationships),
        contradicts: map(q.contradicts),
        presentEvidence: q.presentEvidence === oldId ? id : q.presentEvidence,
      })),
      events: draft.events.map((event) => ({
        ...event,
        sourceEvidence: map(event.sourceEvidence),
        requiresEvidence: map(event.requiresEvidence),
      })),
      mathChallenge: {
        ...challenge,
        source: challenge.source === oldId ? id : challenge.source,
        target: challenge.target === oldId ? id : challenge.target,
        requiresEvidence: map(challenge.requiresEvidence),
      },
    });
  }
  function addEntity(type: Entity["type"] = "Suspect") {
    update({
      entities: [
        ...entities,
        {
          id: `node-${Date.now()}`,
          name: `New ${type.toLowerCase()}`,
          type,
          description: "Add a fictional case detail.",
        },
      ],
    });
  }
  function addLink() {
    if (!edgeFrom || !edgeTo || edgeFrom === edgeTo) {
      setMessage("Choose two different entities for the relationship.");
      return;
    }
    update({
      links: [
        ...caseLinks,
        {
          id: `rel-${Date.now()}`,
          source: edgeFrom,
          target: edgeTo,
          type: edgeType,
          weight: edgeWeight,
          cost: 1,
          directed: edgeDirection === "directed" ? true : edgeDirection === "undirected" ? false : undefined,
          verified: true,
          sourceEvidence: [],
        },
      ],
    });
    setMessage("Relationship added; the graph and matrix preview updated.");
  }
  const [edgeFrom, setEdgeFrom] = useState(""),
    [edgeTo, setEdgeTo] = useState(""),
    [edgeType, setEdgeType] = useState("linked to"),
    [edgeDirection, setEdgeDirection] = useState("default"),
    [edgeWeight, setEdgeWeight] = useState(1);
  function addEvent() {
    update({
      events: [
        ...draft.events,
        {
          id: `event-${Date.now()}`,
          time: "22:00",
          title: "New event",
          description: "Add a fictional event detail.",
        },
      ],
    });
  }
  function removeEvent(id: string) {
    const refs = draft.events.filter(
      (e) => (e.before ?? []).includes(id) || (e.after ?? []).includes(id),
    ).length;
    if (
      refs &&
      !window.confirm(
        "Delete this event and " + refs + " ordering reference(s)?",
      )
    )
      return;
    update({
      events: draft.events
        .filter((e) => e.id !== id)
        .map((e) => ({
          ...e,
          before: (e.before ?? []).filter((x) => x !== id),
          after: (e.after ?? []).filter((x) => x !== id),
        })),
    });
  }
  function addQuestion() {
    const person = entities.find(
      (e) => e.type === "Suspect" || e.type === "Witness",
    );
    if (!person) {
      setMessage("Add a suspect or witness before creating an interview.");
      return;
    }
    update({
      interviews: [
        ...draft.interviews,
        {
          id: `question-${Date.now()}`,
          person: person.name,
          question: "Add the detective’s question.",
          answer: "Add the authored response.",
        },
      ],
    });
  }
  function updateQuestion(id: string, changes: Partial<InterviewQuestion>) {
    update({
      interviews: draft.interviews.map((q, i) =>
        (q.id ?? String(i)) === id ? { ...q, ...changes } : q,
      ),
    });
  }
  function importCase(file: File) {
    if (file.size > 500000) {
      setMessage("Import rejected: file exceeds 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)),
          result = validateCaseData(parsed);
        setDraft(editableCase(parsed));
        setSource("");
        setIssues([...result.errors, ...result.warnings]);
        setMessage(
          result.valid
            ? "JSON imported and structurally valid. Review its content before publishing."
            : "JSON loaded into the editor for repair; review the validation findings.",
        );
      } catch {
        setMessage("Import rejected: the file is not valid JSON.");
      }
    };
    reader.readAsText(file);
  }
  function removeSaved() {
    if (!source) return;
    const isPublished = source === "published",
      key = isPublished ? CUSTOM_CASES_KEY : "crimematrix-case-drafts",
      rows = isPublished ? saved : drafts,
      playtestId = "playtest-" + draft.id,
      hasPlaytest = readCaseList(PLAYTEST_CASES_KEY).some(
        (item) => item.id === playtestId,
      );
    const message =
      "Delete " +
      draft.title +
      " from local " +
      (isPublished ? "archive" : "drafts") +
      "?" +
      (hasPlaytest ? " Its separate playtest copy will also be deleted." : "") +
      " This cannot be undone.";
    if (!window.confirm(message)) return;
    const next = rows.filter((x) => x.id !== draft.id);
    persistList(key, next);
    if (isPublished) setSaved(next);
    else setDrafts(next);
    if (isPublished) {
      const playtests = readCaseList(PLAYTEST_CASES_KEY).filter(
        (item) => item.id !== playtestId,
      );
      persistList(PLAYTEST_CASES_KEY, playtests);
      useGame.getState().reset(playtestId);
    }
    useGame.getState().reset(draft.id);
    setDraft(emptyCase());
    setSource("");
    setIssues([]);
    setMessage("Case deleted locally.");
  }
  function launchPlaytest() {
    if (!showValidation()) {
      setMessage("Resolve validation errors before playtesting.");
      return;
    }
    sessionStorage.setItem(
      "crimematrix-playtest-return",
      JSON.stringify({ draft, source }),
    );
    const testId = `playtest-${draft.id}`;
    const playCase = {
      ...JSON.parse(JSON.stringify(draft)),
      id: testId,
    } as CaseFile;
    const tests = [
      ...readCaseList(PLAYTEST_CASES_KEY).filter((x) => x.id !== testId),
      playCase,
    ];
    persistList(PLAYTEST_CASES_KEY, tests);
    useGame.getState().reset(testId);
    useGame.getState().setActive(testId);
    navigate(`/case/${testId}/board`);
  }
  const preview = (() => {
      try {
        return adjacency(
          entities.map((e) => e.id),
          caseLinks,
        );
      } catch {
        return null;
      }
    })(),
    validation = validateCaseData(draft);
  return (
    <>
      <Title
        eyebrow="AUTHORING TOOL"
        title="Case creator"
        sub="Author and playtest fictional case files locally. Playtest saves use a separate case ID from normal investigations."
      />
      <div className="creator-grid">
        <section className="creator-editor">
          <div className="form-section">
            <span>01 / CASE FILE</span>
            <label className="form-label">
              LOAD SAVED CASE OR DRAFT
              <select value="" onChange={(e) => load(e.target.value)}>
                <option value="">Choose a saved item…</option>
                <optgroup label="Published cases">
                  {saved.map((x) => (
                    <option key={x.id} value={"published|" + x.id}>
                      {x.title}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Drafts">
                  {drafts.map((x) => (
                    <option key={x.id} value={"draft|" + x.id}>
                      {x.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
            <div className="creator-actions">
              <button
                className="outline"
                onClick={() => {
                  setDraft(emptyCase());
                  setSource("");
                  setIssues([]);
                  setMessage("New case draft started.");
                }}
              >
                New case
              </button>
              <button className="outline" onClick={duplicate}>
                Duplicate current
              </button>
              {source && (
                <button className="ghost" onClick={removeSaved}>
                  Delete current
                </button>
              )}
            </div>
            <label className="form-label">
              TITLE
              <input
                value={draft.title}
                onChange={(e) => update({ title: e.target.value })}
              />
            </label>
            <label className="form-label">
              BRIEFING
              <textarea
                value={draft.briefing}
                onChange={(e) => update({ briefing: e.target.value })}
              />
            </label>
            <div className="entity-edit">
              <label>
                DIFFICULTY
                <select
                  value={draft.difficulty}
                  onChange={(e) => update({ difficulty: e.target.value })}
                >
                  {["Easy", "Medium", "Hard", "Expert"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              <label>
                MATHEMATICS FOCUS
                <input
                  value={draft.focus}
                  onChange={(e) => update({ focus: e.target.value })}
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={Boolean(draft.directed)}
                  onChange={(e) => update({ directed: e.target.checked })}
                />{" "}
                Default to directed relationships
              </label>
            </div>
            <p className="subtext">
              Each relationship can inherit this default or be set to directed or undirected.
            </p>
          </div>
          <div className="form-section">
            <span>
              02 / CHARACTERS, EVIDENCE AND ENTITIES <b>{entities.length}</b>
            </span>
            {entities.map((e, i) => (
              <div className="creator-entity" key={e.id}>
                <div className="entity-edit">
                  <input
                    aria-label="Entity ID"
                    defaultValue={e.id}
                    onBlur={(x) => renameEntity(e.id, x.target.value)}
                  />
                  <input
                    aria-label="Entity name"
                    value={e.name}
                    onChange={(x) => changeEntityName(e.id, x.target.value)}
                  />
                    <select
                      aria-label={`Entity type for ${e.name}`}
                    value={e.type}
                    onChange={(x) =>
                      update({
                        entities: entities.map((item, j) =>
                          i === j
                            ? {
                                ...item,
                                type: x.target.value as Entity["type"],
                              }
                            : item,
                        ),
                      })
                    }
                  >
                    {[
                      "Suspect",
                      "Witness",
                      "Evidence",
                      "Location",
                      "Event",
                      "Document",
                      "Object",
                      "Message",
                      "Account",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                  <button
                    className="ghost"
                    onClick={() => removeEntity(e.id)}
                    aria-label={`Remove ${e.name}`}
                  >
                    ×
                  </button>
                </div>
                <textarea
                  aria-label={`${e.name} description`}
                  value={e.description}
                  onChange={(x) =>
                    update({
                      entities: entities.map((item, j) =>
                        i === j
                          ? { ...item, description: x.target.value }
                          : item,
                      ),
                    })
                  }
                />
                <label className="form-label">
                  UNLOCK EVIDENCE IDS
                  <input
                    value={(e.unlockEvidence ?? []).join(", ")}
                    onChange={(x) =>
                      update({
                        entities: entities.map((item, j) =>
                          i === j
                            ? {
                                ...item,
                                unlockEvidence: x.target.value
                                  .split(",")
                                  .map((v) => v.trim())
                                  .filter(Boolean),
                              }
                            : item,
                        ),
                      })
                    }
                  />
                </label>
              </div>
            ))}
            <div className="creator-actions">
              <select aria-label="New entity type" id="new-entity-type">
                <option>Suspect</option>
                <option>Witness</option>
                <option>Evidence</option>
                <option>Location</option>
                <option>Document</option>
                <option>Object</option>
                <option>Event</option>
                <option>Account</option>
                <option>Message</option>
              </select>
              <button
                className="outline"
                onClick={() => {
                  const select = document.getElementById(
                    "new-entity-type",
                  ) as HTMLSelectElement;
                  addEntity(select.value as Entity["type"]);
                }}
              >
                <Plus size={14} /> Add entity
              </button>
            </div>
          </div>
          <div className="form-section">
            <span>
              03 / RELATIONSHIPS <b>{caseLinks.length}</b>
            </span>
            <div className="entity-edit">
              <select
                aria-label="New relationship source entity"
                value={edgeFrom}
                onChange={(e) => setEdgeFrom(e.target.value)}
              >
                <option value="">Source entity…</option>
                {entities.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="New relationship target entity"
                value={edgeTo}
                onChange={(e) => setEdgeTo(e.target.value)}
              >
                <option value="">Target entity…</option>
                {entities.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
              <select
                aria-label="New relationship direction"
                value={edgeDirection}
                onChange={(e) => setEdgeDirection(e.target.value)}
              >
                <option value="default">Use case default</option>
                <option value="directed">Directed</option>
                <option value="undirected">Undirected</option>
              </select>
              <input
                value={edgeType}
                onChange={(e) => setEdgeType(e.target.value)}
                aria-label="Relationship type"
              />
              <input
                type="number"
                min="0"
                max="10"
                step="0.5"
                value={edgeWeight}
                onChange={(e) => setEdgeWeight(Number(e.target.value))}
                aria-label="Relationship strength"
              />
              <button className="outline" onClick={addLink}>
                Add
              </button>
            </div>
            {caseLinks.map((l) => (
              <div className="creator-link" key={l.id}>
                <div className="entity-edit">
                  <select
                    aria-label={`Source entity for relationship ${l.id}`}
                    value={l.source}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id ? { ...x, source: e.target.value } : x,
                        ),
                      })
                    }
                  >
                    {entities.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                  <span>→</span>
                  <select
                    aria-label={`Target entity for relationship ${l.id}`}
                    value={l.target}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id ? { ...x, target: e.target.value } : x,
                        ),
                      })
                    }
                  >
                    {entities.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Direction for relationship ${l.id}`}
                    value={
                      l.directed === true
                        ? "directed"
                        : l.directed === false
                          ? "undirected"
                          : "default"
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id
                            ? {
                                ...x,
                                directed:
                                  value === "default"
                                    ? undefined
                                    : value === "directed",
                              }
                            : x,
                        ),
                      });
                    }}
                  >
                    <option value="default">Use case default</option>
                    <option value="directed">Directed</option>
                    <option value="undirected">Undirected</option>
                  </select>
                  <input
                    aria-label={`Relationship description for ${l.id}`}
                    value={l.type}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id ? { ...x, type: e.target.value } : x,
                        ),
                      })
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    aria-label="Relationship strength"
                    value={l.weight}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id
                            ? { ...x, weight: Number(e.target.value) }
                            : x,
                        ),
                      })
                    }
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    aria-label="Traversal cost"
                    value={l.cost ?? 1}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id
                            ? { ...x, cost: Number(e.target.value) }
                            : x,
                        ),
                      })
                    }
                  />
                  <button
                    className="ghost"
                    onClick={() =>
                      update({ links: caseLinks.filter((x) => x.id !== l.id) })
                    }
                  >
                    ×
                  </button>
                </div>
                <label className="form-label">
                  SOURCE EVIDENCE IDS
                  <input
                    value={(l.sourceEvidence ?? []).join(", ")}
                    onChange={(e) =>
                      update({
                        links: caseLinks.map((x) =>
                          x.id === l.id
                            ? {
                                ...x,
                                sourceEvidence: e.target.value
                                  .split(",")
                                  .map((v) => v.trim())
                                  .filter(Boolean),
                              }
                            : x,
                        ),
                      })
                    }
                    placeholder="evidence-id, evidence-id"
                  />
                </label>
              </div>
            ))}
          </div>
          <div className="form-section">
            <span>
              04 / TIMELINE EVENTS <b>{draft.events.length}</b>
            </span>
            {draft.events.map((event, i) => (
              <div className="creator-event" key={event.id}>
                <div className="entity-edit">
                  <input
                    value={event.id}
                    readOnly
                    aria-label="Stable event ID"
                  />
                    <input
                      aria-label={`Event time for ${event.title}`}
                    type="time"
                    value={event.time}
                    onChange={(e) =>
                      update({
                        events: draft.events.map((x, j) =>
                          j === i ? { ...x, time: e.target.value } : x,
                        ),
                      })
                    }
                  />
                  <input
                    value={event.title}
                    onChange={(e) =>
                      update({
                        events: draft.events.map((x, j) =>
                          j === i ? { ...x, title: e.target.value } : x,
                        ),
                      })
                    }
                    aria-label="Event title"
                  />
                  <button
                    className="ghost"
                    onClick={() => removeEvent(event.id)}
                    aria-label="Delete event"
                  >
                    ×
                  </button>
                </div>
                <textarea
                  value={event.description}
                  onChange={(e) =>
                    update({
                      events: draft.events.map((x, j) =>
                        j === i ? { ...x, description: e.target.value } : x,
                      ),
                    })
                  }
                  aria-label="Event details"
                />
                <div className="entity-edit">
                  <label>
                    PERSON
                    <select
                      value={event.person ?? ""}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? { ...x, person: e.target.value || undefined }
                              : x,
                          ),
                        })
                      }
                    >
                      <option value="">Unassigned</option>
                      {entities
                        .filter(
                          (x) => x.type === "Suspect" || x.type === "Witness",
                        )
                        .map((x) => (
                          <option key={x.id} value={x.name}>
                            {x.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    LOCATION
                    <select
                      value={event.location ?? ""}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? { ...x, location: e.target.value || undefined }
                              : x,
                          ),
                        })
                      }
                    >
                      <option value="">Unassigned</option>
                      {entities
                        .filter((x) => x.type === "Location")
                        .map((x) => (
                          <option key={x.id} value={x.name}>
                            {x.name}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    STATUS
                    <select
                      value={event.status ?? "verified"}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? {
                                  ...x,
                                  status: e.target.value as CaseEvent["status"],
                                }
                              : x,
                          ),
                        })
                      }
                    >
                      <option value="verified">Verified</option>
                      <option value="disputed">Disputed</option>
                    </select>
                  </label>
                </div>
                <div className="entity-edit">
                  <label>
                    Source evidence IDs
                    <input
                      value={(event.sourceEvidence ?? []).join(", ")}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? {
                                  ...x,
                                  sourceEvidence: e.target.value
                                    .split(",")
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Requires evidence IDs
                    <input
                      value={(event.requiresEvidence ?? []).join(", ")}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? {
                                  ...x,
                                  requiresEvidence: e.target.value
                                    .split(",")
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                </div>
                <div className="entity-edit">
                  <label>
                    Must happen before IDs
                    <input
                      value={(event.before ?? []).join(", ")}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? {
                                  ...x,
                                  before: e.target.value
                                    .split(",")
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                  <label>
                    Must happen after IDs
                    <input
                      value={(event.after ?? []).join(", ")}
                      onChange={(e) =>
                        update({
                          events: draft.events.map((x, j) =>
                            j === i
                              ? {
                                  ...x,
                                  after: e.target.value
                                    .split(",")
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
            <button className="outline" onClick={addEvent}>
              <Plus size={14} /> Add event
            </button>
          </div>
          <div className="form-section">
            <span>
              05 / INTERVIEWS AND BRANCHES <b>{draft.interviews.length}</b>
            </span>
            {draft.interviews.map((q, i) => (
              <div className="creator-question" key={q.id ?? i}>
                <div className="entity-edit">
                  <select
                    aria-label={`Interview subject for question ${q.id ?? i + 1}`}
                    value={q.person}
                    onChange={(e) =>
                      updateQuestion(q.id ?? String(i), {
                        person: e.target.value,
                      })
                    }
                  >
                    {entities
                      .filter(
                        (x) => x.type === "Suspect" || x.type === "Witness",
                      )
                      .map((x) => (
                        <option key={x.id} value={x.name}>
                          {x.name}
                        </option>
                      ))}
                  </select>
                  <button
                    className="ghost"
                    onClick={() => {
                      const removedId = q.id ?? String(i);
                      update({
                        interviews: draft.interviews
                          .filter((_, j) => j !== i)
                          .map((branch) => ({
                            ...branch,
                            requiresDialogue: (
                              branch.requiresDialogue ?? []
                            ).filter((id) => id !== removedId),
                          })),
                      });
                    }}
                  >
                    Remove
                  </button>
                </div>
                <label className="form-label">
                  QUESTION
                  <input
                    value={q.question}
                    onChange={(e) =>
                      updateQuestion(q.id ?? String(i), {
                        question: e.target.value,
                      })
                    }
                  />
                </label>
                <label className="form-label">
                  AUTHORED RESPONSE
                  <textarea
                    value={q.answer}
                    onChange={(e) =>
                      updateQuestion(q.id ?? String(i), {
                        answer: e.target.value,
                      })
                    }
                  />
                </label>
                <div className="entity-edit">
                  <label>
                    Requires evidence IDs
                    <input
                      value={(q.requiresEvidence ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          requiresEvidence: e.target.value
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label>
                    Present evidence ID
                    <input
                      value={q.presentEvidence ?? ""}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          presentEvidence: e.target.value || undefined,
                        })
                      }
                    />
                  </label>
                </div>
                <div className="entity-edit">
                  <label>
                    Requires prior question IDs
                    <input
                      value={(q.requiresDialogue ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          requiresDialogue: e.target.value
                            .split(",")
                            .map((value) => value.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label>
                    Requires relationship IDs
                    <input
                      value={(q.requiresRelationships ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          requiresRelationships: e.target.value
                            .split(",")
                            .map((value) => value.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                </div>
                <label className="form-label">
                  <input
                    type="checkbox"
                    checked={Boolean(q.requiresChallenge)}
                    onChange={(e) =>
                      updateQuestion(q.id ?? String(i), {
                        requiresChallenge: e.target.checked,
                      })
                    }
                  /> Requires a correctly solved mathematics challenge
                </label>
                <div className="entity-edit">
                  <label>
                    Reveals evidence IDs
                    <input
                      value={(q.revealsEvidence ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          revealsEvidence: e.target.value
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label>
                    Reveals relationship IDs
                    <input
                      value={(q.revealsRelationships ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          revealsRelationships: e.target.value
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label>
                    Contradicts evidence IDs
                    <input
                      value={(q.contradicts ?? []).join(", ")}
                      onChange={(e) =>
                        updateQuestion(q.id ?? String(i), {
                          contradicts: e.target.value
                            .split(",")
                            .map((v) => v.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                </div>
              </div>
            ))}
            <button className="outline" onClick={addQuestion}>
              <Plus size={14} /> Add question or branch
            </button>
          </div>
          <div className="form-section">
            <span>06 / MATHEMATICAL CHALLENGE</span>
            <label className="form-label">
              TASK TYPE
              <select
                value={challenge.kind}
                onChange={(e) =>
                  update({
                    mathChallenge: {
                      ...challenge,
                      kind: e.target.value as MathChallenge["kind"],
                    },
                  })
                }
              >
                {[
                  "walk-count",
                  "shortest-path",
                  "direct-link",
                  "component-count",
                  "matrix-rank",
                  "centrality-rank",
                  "matrix-difference",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label className="form-label">
              PLAYER PROMPT
              <textarea
                value={challenge.question}
                onChange={(e) =>
                  update({
                    mathChallenge: { ...challenge, question: e.target.value },
                  })
                }
              />
            </label>
            <div className="entity-edit">
              <label>
                Source / ranked entity
                <select
                  value={challenge.source ?? ""}
                  onChange={(e) =>
                    update({
                      mathChallenge: {
                        ...challenge,
                        source: e.target.value || undefined,
                      },
                    })
                  }
                >
                  <option value="">Choose…</option>
                  {entities.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Target entity
                <select
                  value={challenge.target ?? ""}
                  onChange={(e) =>
                    update({
                      mathChallenge: {
                        ...challenge,
                        target: e.target.value || undefined,
                      },
                    })
                  }
                >
                  <option value="">Choose…</option>
                  {entities.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Walk exponent
                <input
                  type="number"
                  min="0"
                  max="8"
                  value={challenge.exponent ?? 2}
                  onChange={(e) =>
                    update({
                      mathChallenge: {
                        ...challenge,
                        exponent: Number(e.target.value),
                      },
                    })
                  }
                />
              </label>
            </div>
            <label className="form-label">
              Unlock after evidence IDs
              <input
                value={(challenge.requiresEvidence ?? []).join(", ")}
                onChange={(e) =>
                  update({
                    mathChallenge: {
                      ...challenge,
                      requiresEvidence: e.target.value
                        .split(",")
                        .map((v) => v.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </label>
          </div>
          <div className="form-section">
            <span>07 / CANONICAL SOLUTION</span>
            <label className="form-label">
              RESPONSIBLE SUSPECT
              <select
                value={draft.solution}
                onChange={(e) => update({ solution: e.target.value })}
              >
                <option value="">Choose suspect…</option>
                {entities
                  .filter((x) => x.type === "Suspect")
                  .map((e) => (
                    <option key={e.id} value={e.name}>
                      {e.name}
                    </option>
                  ))}
              </select>
            </label>
            <label className="form-label">
              SOLUTION EVIDENCE IDS
              <input
                value={draft.solutionEvidence.join(", ")}
                onChange={(e) =>
                  update({
                    solutionEvidence: e.target.value
                      .split(",")
                      .map((v) => v.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
            <label className="form-label">
              RECONSTRUCTION
              <textarea
                value={draft.solutionExplanation}
                onChange={(e) =>
                  update({ solutionExplanation: e.target.value })
                }
              />
            </label>
            <label className="form-label">
              MOTIVE
              <textarea
                value={draft.motive}
                onChange={(e) => update({ motive: e.target.value })}
              />
            </label>
          </div>
          <div className="form-section">
            <span>08 / CASE DATA</span>
            <div className="creator-actions">
              <button className="outline" onClick={saveDraft}>
                Save draft
              </button>
              <button className="button primary" onClick={publish}>
                Publish locally
              </button>
              <button className="outline" onClick={launchPlaytest}>
                Launch playtest
              </button>
              <button
                className="outline"
                onClick={() => {
                  const a = document.createElement("a");
                  a.href = URL.createObjectURL(
                    new Blob([JSON.stringify(draft, null, 2)], {
                      type: "application/json",
                    }),
                  );
                  a.download = `${draft.id}.json`;
                  a.click();
                }}
              >
                Export JSON
              </button>
              <label className="button outline">
                Import JSON
                <input
                  type="file"
                  accept="application/json,.json"
                  hidden
                  onChange={(e) =>
                    e.target.files?.[0] && importCase(e.target.files[0])
                  }
                />
              </label>
            </div>
            {message && (
              <p className="success-msg" role="status">
                {message}
              </p>
            )}
            {issues.length > 0 && (
              <div className="validation-list" role="alert">
                <b>VALIDATION FINDINGS</b>
                {issues.map((item, i) => (
                  <p key={i}>{item}</p>
                ))}
              </div>
            )}
          </div>
        </section>
        <aside className="creator-preview">
          <Eyebrow>LIVE GRAPH AND MATRIX PREVIEW</Eyebrow>
          <div className="creator-graph">
            <Suspense
              fallback={
                <div className="graph-loading" role="status">
                  Loading graph preview…
                </div>
              }
            >
              <InvestigationGraph
                nodes={entities}
                edges={caseLinks}
                selectedId=""
                pathIds={[]}
                search=""
                directed={Boolean(draft.directed)}
                onSelect={() => {}}
              />
            </Suspense>
          </div>
          <p>
            {preview
              ? `${preview.length} × ${preview.length} adjacency matrix · rank ${rank(preview)} · ${
                  components(
                    entities.map((x) => x.id),
                    caseLinks,
                  ).length
                } components`
              : "Fix relationship references to preview matrix calculations."}
          </p>
          {preview && (
            <div className="matrix-wrap" tabIndex={0} role="region" aria-label="Scrollable creator preview matrix">
              <table className="matrix">
                <caption className="sr-only">
                  Custom-case adjacency matrix preview in stable entity order.
                </caption>
                <thead>
                  <tr>
                    <th scope="col"></th>
                    {entities.map((entity) => (
                      <th key={entity.id} scope="col" title={entity.name}>
                        {entity.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {preview.map((row, i) => (
                    <tr key={i}>
                      <th scope="row" title={entities[i].name}>
                        {entities[i].name}
                      </th>
                      {row.map((value, j) => (
                        <td className={value ? "filled" : ""} key={j}>
                          {value || "·"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <h3>{draft.title}</h3>
          <p>{draft.briefing || "Your case briefing will appear here."}</p>
          <div className="callout">
            <Lightbulb size={16} />
            <p>
              Structural validation can identify broken references. A clean
              result does not prove that the mystery is fair or solvable; use
              playtest mode to review the full player path.
            </p>
          </div>
          <div className="validation-list">
            <b>LIVE STATUS</b>
            <p>
              {validation.errors.length
                ? `${validation.errors.length} validation error(s)`
                : validation.warnings.length
                  ? `${validation.warnings.length} warning(s)`
                  : "No structural errors detected."}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
function newCaseId() {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
function emptyCase(): CaseFile {
  return {
    id: newCaseId(),
    title: "Untitled Case",
    difficulty: "Medium",
    focus: "Graph investigation · custom challenge",
    briefing: "",
    entities: [],
    links: [],
    solution: "",
    solutionEvidence: [],
    solutionExplanation: "",
    motive: "",
    events: [],
    interviews: [],
    mathChallenge: {
      kind: "component-count",
      question:
        "How many weakly connected components are in the current verified network?",
      requiresEvidence: [],
    },
  };
}
function NotFound() {
  return (
    <Title
      eyebrow="NO CASE FOUND"
      title="This file is unavailable"
      sub="Return to the archive and select an active case."
    />
  );
}
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route
          path="/cases"
          element={
            <Shell>
              <Archives />
            </Shell>
          }
        />
        <Route
          path="/case/:id/board"
          element={
            <Shell>
              <Board />
            </Shell>
          }
        />
        <Route
          path="/case/:id/evidence"
          element={
            <Shell>
              <Evidence />
            </Shell>
          }
        />
        <Route
          path="/case/:id/matrix"
          element={
            <Shell>
              <Matrix />
            </Shell>
          }
        />
        <Route
          path="/case/:id/timeline"
          element={
            <Shell>
              <Timeline />
            </Shell>
          }
        />
        <Route
          path="/case/:id/interrogation"
          element={
            <Shell>
              <Interrogation />
            </Shell>
          }
        />
        <Route
          path="/case/:id/verdict"
          element={
            <Shell>
              <Verdict />
            </Shell>
          }
        />
        <Route
          path="/case-builder"
          element={
            <Shell>
              <Creator />
            </Shell>
          }
        />
        <Route
          path="*"
          element={
            <Shell>
              <NotFound />
            </Shell>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
export default App;
