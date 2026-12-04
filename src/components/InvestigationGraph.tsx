import { useEffect, useMemo, useRef, useState } from "react";
import cytoscape, { type Core, type ElementDefinition } from "cytoscape";
import type { Entity, Link } from "../data/cases";
type Layout = "cose" | "circle" | "grid" | "breadthfirst" | "concentric";
type Props = {
  nodes: Entity[];
  edges: Link[];
  selectedId: string;
  pathIds: string[];
  search: string;
  directed: boolean;
  onSelect: (id: string) => void;
};
const edgeClasses = (edge: Link, defaultDirected: boolean) =>
  [
    edge.hypothesis
      ? "hypothesis"
      : edge.verified === false
        ? "disputed"
        : "verified",
    (edge.directed ?? defaultDirected) ? "directed" : "undirected",
  ].join(" ");
export default function InvestigationGraph({
  nodes,
  edges,
  selectedId,
  pathIds,
  search,
  directed,
  onSelect,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    wrap = useRef<HTMLDivElement>(null),
    cyRef = useRef<Core | null>(null),
    selectRef = useRef(onSelect),
    [layout, setLayout] = useState<Layout>("cose"),
    [labels, setLabels] = useState(true),
    [message, setMessage] = useState(""),
    [pinnedIds, setPinnedIds] = useState<string[]>([]);
  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);
  function selectEntity(id: string) {
    selectRef.current(id);
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().removeClass("neighbor");
    cy.getElementById(id).closedNeighborhood().addClass("neighbor");
  }
  function togglePin(id: string) {
    const node = cyRef.current?.getElementById(id);
    if (!node?.length) return;
    const release = node.locked();
    release ? node.unlock() : node.lock();
    setPinnedIds((current) =>
      release
        ? current.filter((value) => value !== id)
        : [...new Set([...current, id])],
    );
    setMessage(release ? "Node released." : "Node pinned in place.");
  }
  useEffect(() => {
    if (!host.current) return;
    const initial: ElementDefinition[] = [
      ...nodes.map((n) => ({
        data: {
          id: n.id,
          label: n.name,
          type: n.type,
          description: n.description,
        },
        classes: n.type.toLowerCase(),
      })),
      ...edges.map((e) => ({
        data: {
          id: e.id,
          source: e.source,
          target: e.target,
          label: e.hypothesis ? `${e.type} · HYPOTHESIS` : e.type,
          weight: e.weight,
          directed: e.directed ?? directed,
        },
        classes: edgeClasses(e, directed),
      })),
    ];
    const cy = cytoscape({
      container: host.current,
      elements: initial,
      style: [
        {
          selector: "node",
          style: {
            "background-color": "#91a1b1",
            "border-color": "#d5d9dd",
            "border-width": "1px",
            label: "data(label)",
            color: "#e6e8ec",
            "font-size": "10px",
            "font-family": "Arial, sans-serif",
            "text-wrap": "wrap",
            "text-max-width": "100px",
            "text-valign": "bottom",
            "text-margin-y": 6,
            width: "14px",
            height: "14px",
          },
        },
        { selector: "node.suspect", style: { "background-color": "#c87577" } },
        { selector: "node.witness", style: { "background-color": "#b09acb" } },
        {
          selector: "node.evidence, node.document, node.object",
          style: { "background-color": "#c49a5a" },
        },
        {
          selector: "node.location, node.event",
          style: { "background-color": "#67bdb4" },
        },
        {
          selector: "node.account, node.message",
          style: { "background-color": "#83aeb0" },
        },
        {
          selector: "edge",
          style: {
            width: "1.5px",
            "line-color": "#778293",
            "curve-style": "bezier",
            "target-arrow-shape": "none",
            "target-arrow-color": "#b9a478",
            "arrow-scale": 0.8,
            label: labels ? "data(label)" : "",
            "font-size": "7px",
            color: "#aeb5bd",
            "text-background-color": "#0c1015",
            "text-background-opacity": 0.85,
            "text-background-padding": "2px",
          },
        },
        {
          selector: "edge.directed",
          style: { "target-arrow-shape": "triangle" },
        },
        {
          selector: "edge.undirected",
          style: { "target-arrow-shape": "none" },
        },
        { selector: "edge.verified", style: { "line-color": "#6d8675" } },
        {
          selector: "edge.disputed",
          style: {
            "line-style": "dotted",
            "line-color": "#c87577",
            "target-arrow-color": "#c87577",
          },
        },
        {
          selector: "edge.hypothesis",
          style: {
            "line-style": "dashed",
            "line-color": "#d9878b",
            "target-arrow-color": "#d9878b",
          },
        },
        {
          selector: ".selected",
          style: {
            "border-width": "3px",
            "border-color": "#f0c978",
            width: "20px",
            height: "20px",
          },
        },
        {
          selector: ".path-highlight",
          style: {
            "border-width": "3px",
            "border-color": "#67bdb4",
            "line-color": "#67bdb4",
            "target-arrow-color": "#67bdb4",
            width: "3px",
          },
        },
        {
          selector: ".neighbor",
          style: { "border-width": "2px", "border-color": "#e6e8ec" },
        },
        {
          selector: ".search-match",
          style: { "border-width": "3px", "border-color": "#f0c978" },
        },
        { selector: ".dimmed", style: { opacity: 0.18 } },
      ],
      layout: { name: layout, animate: false, fit: true, padding: 35 },
      minZoom: 0.2,
      maxZoom: 3,
      boxSelectionEnabled: true,
    });
    cy.on("tap", "node", (event) => selectEntity(event.target.id()));
    cy.on("cxttap", "node", (event) => {
      const node = event.target;
      togglePin(node.id());
    });
    cyRef.current = cy;
    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, []);
  const nodeKey = useMemo(
      () =>
        nodes
          .map((n) => [n.id, n.name, n.type].join("~"))
          .sort()
          .join("|"),
      [nodes],
    ),
    edgeKey = useMemo(
      () =>
        edges
          .map((e) => [e.id, e.source, e.target, e.type, e.weight, e.directed ?? directed].join("~"))
          .sort()
          .join("|"),
      [edges, directed],
    );
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const wantedNodes = new Set(nodes.map((n) => n.id)),
      wantedEdges = new Set(edges.map((e) => e.id));
    cy.batch(() => {
      cy.edges().forEach((e) => {
        if (!wantedEdges.has(e.id())) e.remove();
      });
      cy.nodes().forEach((n) => {
        if (!wantedNodes.has(n.id())) n.remove();
      });
      for (const n of nodes) {
        const current = cy.getElementById(n.id);
        if (current.length) {
          current.data({
            label: n.name,
            type: n.type,
            description: n.description,
          });
          current.classes(n.type.toLowerCase());
        } else
          cy.add({
            data: {
              id: n.id,
              label: n.name,
              type: n.type,
              description: n.description,
            },
            classes: n.type.toLowerCase(),
          });
      }
      for (const e of edges) {
        const data = {
          label: e.hypothesis ? `${e.type} · HYPOTHESIS` : e.type,
          weight: e.weight,
          directed: e.directed ?? directed,
        };
        const current = cy.getElementById(e.id);
        if (
          current.length &&
          (current.source().id() !== e.source ||
            current.target().id() !== e.target)
        ) {
          current.remove();
          cy.add({
            data: { id: e.id, source: e.source, target: e.target, ...data },
            classes: edgeClasses(e, directed),
          });
        } else if (current.length) {
          current.data(data);
          current.classes(edgeClasses(e, directed));
        } else
          cy.add({
            data: { id: e.id, source: e.source, target: e.target, ...data },
            classes: edgeClasses(e, directed),
          });
      }
    });
    cy.layout({ name: layout, animate: false, fit: true, padding: 35 }).run();
  }, [nodeKey, edgeKey]);
  useEffect(() => {
    cyRef.current
      ?.layout({ name: layout, animate: false, fit: true, padding: 35 })
      .run();
  }, [layout]);
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.style()
      .selector("edge")
      .style({
        label: labels ? "data(label)" : "",
      })
      .update();
  }, [labels]);
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;
    cy.elements().removeClass("selected path-highlight search-match dimmed");
    if (selectedId) cy.getElementById(selectedId).addClass("selected");
    if (pathIds.length) {
      for (const id of pathIds)
        cy.getElementById(id).addClass("path-highlight");
      cy.edges().forEach((edge) => {
        if (
          pathIds.includes(edge.source().id()) &&
          pathIds.includes(edge.target().id())
        )
          edge.addClass("path-highlight");
      });
    }
    const term = search.trim().toLowerCase();
    if (term) {
      cy.elements().addClass("dimmed");
      cy.nodes()
        .filter((n) => String(n.data("label")).toLowerCase().includes(term))
        .removeClass("dimmed")
        .addClass("search-match");
    }
  }, [selectedId, pathIds.join("|"), search, nodeKey, edgeKey]);
  function fit() {
    cyRef.current?.fit(undefined, 35);
  }
  function exportPng() {
    const cy = cyRef.current;
    if (!cy) return;
    const data = cy.png({ full: true, bg: "#0c1015", scale: 2 });
    const a = document.createElement("a");
    a.href = data;
    a.download = "crimematrix-investigation.png";
    a.click();
  }
  async function fullscreen() {
    try {
      if (!wrap.current) return;
      if (!document.fullscreenElement) await wrap.current.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      setMessage("Fullscreen is unavailable in this browser context.");
    }
  }
  return (
    <div className="cy-wrap" ref={wrap}>
      <div className="cy-toolbar">
        <label>
          LAYOUT{" "}
          <select
            value={layout}
            onChange={(e) => setLayout(e.target.value as Layout)}
          >
            <option value="cose">Force</option>
            <option value="circle">Circular</option>
            <option value="grid">Grid</option>
            <option value="breadthfirst">Hierarchical</option>
            <option value="concentric">Concentric</option>
          </select>
        </label>
        <button
          className="ghost"
          onClick={() => cyRef.current?.zoom(cyRef.current.zoom() * 1.2)}
        >
          Zoom +
        </button>
        <button
          className="ghost"
          onClick={() => cyRef.current?.zoom(cyRef.current.zoom() / 1.2)}
        >
          Zoom −
        </button>
        <button className="ghost" onClick={fit}>
          Fit
        </button>
        <button
          className="ghost"
          onClick={() => {
            const cy = cyRef.current;
            if (cy) {
              cy.nodes().unlock();
              cy.layout({
                name: layout,
                animate: false,
                fit: true,
                padding: 35,
              }).run();
            }
          }}
        >
          Reset layout
        </button>
        <button className="ghost" onClick={fullscreen}>
          Fullscreen
        </button>
        <button className="ghost" onClick={() => setLabels(!labels)}>
          {labels ? "Hide labels" : "Show labels"}
        </button>
        <button className="ghost" onClick={exportPng}>
          Export PNG
        </button>
        <span className="cy-edge-key">
          <i className="verified-key" /> VERIFIED <i className="disputed-key" />{" "}
          DISPUTED <i className="hypothesis-key" /> HYPOTHESIS
        </span>
        <span className="cy-status">
          Drag nodes · scroll to zoom · drag canvas to pan · right-click a node
          to pin
        </span>
      </div>
      <p id="graph-aria-description" className="sr-only">
        Interactive network. Use the accessible network details below to inspect
        every visible entity and relationship, select an entity, or pin and
        release a node without dragging or right-clicking.
      </p>
      <div
        ref={host}
        className="cy-canvas"
        role="region"
        aria-label="Interactive fictional investigation relationship graph"
        aria-describedby="graph-aria-description"
      />
      <details className="cy-accessible-list">
        <summary>Accessible network and entity controls</summary>
        <div className="cy-accessible-network">
          <h3>Visible entities</h3>
          <ul>
            {nodes.map((node) => (
              <li key={node.id}>
                <span>
                  {node.name} · {node.type} · {node.description}
                </span>
                <button
                  className="ghost"
                  aria-pressed={selectedId === node.id}
                  onClick={() => selectEntity(node.id)}
                >
                  Inspect {node.name}
                </button>
                <button
                  className="ghost"
                  aria-pressed={pinnedIds.includes(node.id)}
                  onClick={() => togglePin(node.id)}
                >
                  {pinnedIds.includes(node.id) ? "Release" : "Pin"} {node.name}
                </button>
              </li>
            ))}
          </ul>
          <h3>Visible relationships</h3>
          <ul>
            {edges.map((edge) => {
              const source = nodes.find((node) => node.id === edge.source)?.name ?? edge.source,
                target = nodes.find((node) => node.id === edge.target)?.name ?? edge.target,
                direction = edge.directed ?? directed,
                kind = edge.hypothesis
                  ? "player hypothesis"
                  : edge.verified === false
                    ? "disputed relationship"
                    : "verified relationship";
              return (
                <li key={edge.id}>
                  {direction
                    ? `${source} to ${target}`
                    : `${source} and ${target}`} — {kind}: {edge.type};{" "}
                  {direction ? "directed" : "undirected"}
                  {edge.sourceEvidence?.length
                    ? `; supported by ${edge.sourceEvidence.join(", ")}`
                    : ""}
                </li>
              );
            })}
          </ul>
        </div>
      </details>
      <div className="cy-foot">
        <span>{nodes.length} ENTITIES</span>
        <span>{edges.length} RELATIONSHIPS</span>
        {message && <span role="status">{message}</span>}
      </div>
    </div>
  );
}
