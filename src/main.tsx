import { traceCode } from "./code";
import { costs } from "./lesson";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, NavLink, Routes, Route, Link } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import {
  PanelLeft,
  Sun,
  Moon,
  LayoutGrid,
  Boxes,
  Braces,
  ArrowUpRight,
  ArrowRight,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  Layers,
  Rows3,
  GitBranch,
  Link2,
  Repeat2,
  Waypoints,
  Network,
  Workflow,
  Table2,
  GalleryHorizontalEnd,
  AlignEndHorizontal,
  ArrowLeftRight,
  Hash,
  SkipBack,
  SkipForward,
  Copy,
  Shuffle,
} from "lucide-react";
import {
  names,
  descriptions,
  examples,
  group,
  slug,
  operations,
} from "./catalog";
import { sample, run, type Model, type Frame } from "./engine";
import { Diagram } from "./Diagram";
import "./style.css";
const icons = [
  Table2,
  Link2,
  ArrowLeftRight,
  Repeat2,
  Layers,
  GalleryHorizontalEnd,
  Repeat2,
  AlignEndHorizontal,
  Hash,
  GitBranch,
  Network,
  Workflow,
  Waypoints,
  GitBranch,
];
const initial = (s: Model): Frame => ({
  state: s,
  message: "Choose an operation to begin.",
  pointer: "",
  active: [],
});
const previews = names.map((_, k) => initial(sample(k)));
function Preview() {
  const [tick, set] = useState(0),
    [playing, play] = useState(
      !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => set((x) => (x + 1) % 4), 1800);
    return () => clearInterval(t);
  }, [playing]);
  return (
    <div className="preview">
      <div className="previewtop">
        <span>
          <i /> LIVE PREVIEW
        </span>
        <button
          aria-label={playing ? "Pause preview" : "Play preview"}
          onClick={() => play(!playing)}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      </div>
      <svg viewBox="0 0 350 124" aria-label="Linked list insertion preview">
        <defs>
          <marker
            id="arr"
            orient="auto"
            refX="5"
            refY="3"
            markerWidth="6"
            markerHeight="6"
          >
            <path d="m0 0 5 3-5 3" stroke="#80c9b1" fill="none" />
          </marker>
        </defs>
        {[10, 20, 30].map((v, i) => (
          <g key={v} transform={`translate(${29 + i * 118} 42)`}>
            <text x="26" y="-12">
              {i === 0 ? "HEAD" : i === 2 ? "TAIL" : ""}
            </text>
            <rect width="54" height="36" rx="6" />
            <path d="M37 0v36" stroke="#5e9d8b" />
            <circle cx="45" cy="18" r="2.5" fill="#87d0b6" />
            <text x="18" y="23" className="number">
              {v}
            </text>
            {i < 2 && !(i === 1 && tick === 3) && (
              <path d="M54 18h61" stroke="#80c9b1" markerEnd="url(#arr)" />
            )}
          </g>
        ))}
        <g opacity={tick === 0 ? 0.55 : 1}>
          <rect
            x="207"
            y="88"
            width="41"
            height="27"
            rx="5"
            strokeDasharray={tick < 2 ? "3 2" : undefined}
          />
          <text x="228" y="106" className="number">
            25
          </text>
          {tick >= 2 && (
            <path
              d="M248 101 Q286 101 290 80"
              fill="none"
              stroke="#80c9b1"
              markerEnd="url(#arr)"
            />
          )}
          {tick === 3 && (
            <path
              d="M200 62 Q220 62 225 86"
              stroke="#80c9b1"
              fill="none"
              markerEnd="url(#arr)"
            />
          )}
        </g>
      </svg>
      <footer>
        <span>Linked list insertion</span>
        <div>
          {[0, 1, 2, 3].map((x) => (
            <b className={x === tick ? "on" : ""} key={x} />
          ))}
        </div>
      </footer>
    </div>
  );
}
function Overview() {
  const [filter, set] = useState("All structures");
  return (
    <>
      <section className="hero">
        <div>
          <div className="eyebrow">
            <span className="dash" /> VISUALIZATION STUDIO
          </div>
          <h1>
            See Data Structures
            <br />
            <em>Come to Life.</em>
          </h1>
          <p>
            Learn how data is stored, connected, accessed, and modified through
            interactive animations and step-by-step visual explanations.
          </p>
          <Link className="primary" to="/arrays">
            Start Exploring <ArrowRight size={16} />
          </Link>
        </div>
        <Preview />
      </section>
      <section className="library">
        <div className="eyebrow">
          <span className="dash" /> STRUCTURE LIBRARY
        </div>
        <h2>Explore data structures</h2>
        <div className="filters">
          {["All structures", "Linear", "Trees", "Graphs", "Hashing"].map(
            (a, i) => (
              <button
                key={a}
                className={filter === a ? "selected" : ""}
                onClick={() => set(a)}
              >
                {React.createElement(
                  [LayoutGrid, Rows3, GitBranch, Waypoints, Hash][i],
                  { size: 14 },
                )}
                {a}
              </button>
            ),
          )}
        </div>
        <div className="cards">
          {names.map(
            (name, k) =>
              (filter === "All structures" || filter === group(k)) && (
                <Link
                  to={"/" + slug(k)}
                  key={name}
                  className={"card color" + (k % 4)}
                >
                  <div className="art">
                    <span>{String(k + 2).padStart(2, "0")}</span>
                    <Diagram k={k} frame={previews[k]} mini />
                  </div>
                  <div className="cardbody">
                    <h3>
                      {name}
                      <ArrowUpRight size={17} />
                    </h3>
                    <p>{descriptions[k]}</p>
                  </div>
                </Link>
              ),
          )}
        </div>
      </section>
    </>
  );
}
function Studio({ k }: { k: number }) {
  const [base, setBase] = useState(() => sample(k)),
    [frames, setFrames] = useState(() => [initial(base)]),
    [i, at] = useState(0),
    [playing, play] = useState(false),
    [speed, rate] = useState(1),
    [op, choose] = useState(operations[k][0]),
    [value, val] = useState(k === 13 ? "cart" : k === 12 ? "A" : "25"),
    [index, idx] = useState("2"),
    [other, dest] = useState(k === 12 ? "D" : "20"),
    [weight, wt] = useState("1"),
    [error, err] = useState(""),
    [lang, language] = useState("Pseudocode"),
    [copied, copy] = useState(false);
  const frame = frames[i],
    s = frame.state;
  useEffect(() => {
    if (!playing) return;
    if (i === frames.length - 1) {
      play(false);
      return;
    }
    const timer = setTimeout(() => at(i + 1), 1000 / speed);
    return () => clearTimeout(timer);
  }, [playing, i, frames, speed]);
  function reset(next: Model) {
    play(false);
    setBase(next);
    setFrames([initial(next)]);
    at(0);
    err("");
  }
  function start() {
    try {
      const trace = run(
        k,
        base,
        op,
        value,
        index.trim() ? Number(index) : NaN,
        other,
        weight.trim() ? Number(weight) : NaN,
      );
      setFrames(trace);
      at(0);
      setBase(trace.at(-1)!.state);
      play(true);
      err("");
    } catch (e) {
      err((e as Error).message);
    }
  }
  const disabled = playing || i < frames.length - 1;
  const complexity = costs(k, op);
  const { lines: rendered, ranges } = React.useMemo(
    () => traceCode(frames, lang),
    [frames, lang],
  );
  return (
    <section className="studio">
      <div className="eyebrow">
        <span className="dash" />
        {group(k).toUpperCase()} STRUCTURE
      </div>
      <h1>{names[k]}</h1>
      <p>
        {descriptions[k]} Example: {examples[k].toLowerCase()}.
      </p>
      <div className="work">
        <div className="workhead">
          <b>Visualization canvas</b>
          <span>
            <button onClick={() => reset(sample(k, true))}>
              <Shuffle size={14} /> Random data
            </button>
            <button onClick={() => reset(sample(k))}>
              <RotateCcw size={14} /> Reset
            </button>
          </span>
        </div>
        <div className="canvas">
          <Diagram k={k} frame={frame} />
        </div>
        {k === 11 && <div className="storage"><b>Heap array</b>{s.nodes.map((node,index)=><span key={node.id} className={frame.active.includes(node.id)?"current":""}>{node.v}<small>{index}</small></span>)}</div>}
        {k === 0 && <div className="storage"><b>Contiguous memory</b>{s.nodes.map((p,j)=><span key={p.id}>0x{(256+4*(p.slot??j)).toString(16)}</span>)}</div>}
        {k === 8 && (
          <p>
            Load factor {s.nodes.length} / {s.capacity} ={" "}
            {(s.nodes.length / s.capacity).toFixed(2)}
          </p>
        )}
        <div className="playbar">
          <button
            aria-label="Previous step"
            disabled={!i}
            onClick={() => {
              play(false);
              at(i - 1);
            }}
          >
            <SkipBack />
          </button>
          <button
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => {
              if (i === frames.length - 1) at(0);
              play(!playing);
            }}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label="Next step"
            disabled={i === frames.length - 1}
            onClick={() => {
              play(false);
              at(i + 1);
            }}
          >
            <SkipForward />
          </button>
          <button
            aria-label="Replay"
            onClick={() => {
              at(0);
              play(true);
            }}
          >
            <RotateCcw />
          </button>
          <small>
            Step {i + 1} / {frames.length}
          </small>
          <label>
            Speed{" "}
            <input
              type="range"
              min=".5"
              max="3"
              step=".5"
              value={speed}
              onChange={(e) => rate(+e.target.value)}
            />
          </label>
        </div>
      </div>
      <div className="explanation" aria-live="polite">
        {frame.message}
      </div>
      <section className="controls">
        <h3>Operation controls</h3>
        <div className="fields">
          <label>
            Operation
            <select
              aria-label="Operation"
              value={op}
              onChange={(e) => choose(e.target.value)}
            >
              {operations[k].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            {k === 13 ? "Word" : k === 12 ? "Vertex" : "Value"}
            <input value={value} onChange={(e) => val(e.target.value)} />
          </label>
          {/index|Update|Access/.test(op) && (
            <label>
              Index (zero-based)
              <input
                type="number"
                value={index}
                onChange={(e) => idx(e.target.value)}
              />
            </label>
          )}
          {(k === 12 || k === 9) && (
            <label>
              {k === 9 ? "Parent" : "Destination"}
              <input value={other} onChange={(e) => dest(e.target.value)} />
            </label>
          )}
          {op === "Add edge" && (
            <label>
              Weight
              <input
                type="number"
                value={weight}
                onChange={(e) => wt(e.target.value)}
              />
            </label>
          )}
          <button className="primary" disabled={disabled} onClick={start}>
            <Play size={14} />
            Run operation
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
        {[0, 8, 11, 12].includes(k) && (
          <label>
            Mode{" "}
            <select
              value={base.mode}
              onChange={(e) => {
                const next = { ...base, mode: e.target.value };
                if (k === 11 && next.nodes.length) reset(run(k, next, "Build heap").at(-1)!.state);
                else if (k === 8) reset({ ...next, nodes: [], tombs: [] });
                else reset(next);
              }}
            >
              {(k === 0
                ? ["Dynamic", "Fixed"]
                : k === 8
                  ? ["Chaining", "Linear probing"]
                  : k === 11
                    ? ["Min heap", "Max heap"]
                    : ["Directed", "Undirected"]
              ).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        {(k === 4 || k === 6 || k === 8 || base.mode === "Fixed") && (
          <label>
            {" "}
            Capacity{" "}
            <select
              value={base.capacity}
              onChange={(e) =>
                reset({
                  ...base,
                  nodes: [],
                  edges: [],
                  front: 0,
                  tombs: [],
                  capacity: +e.target.value,
                })
              }
            >
              {[4, 6, 8, 10, 12].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
      </section>
      {k === 12 && (
        <details>
          <summary>Adjacency list and matrix</summary>
          <pre>
            {s.nodes
              .map((p) => {
                const row = s.nodes.map((q) =>
                  s.edges.find(
                    (t) =>
                      (t.a === p.id && t.b === q.id) ||
                      (s.mode === "Undirected" && t.a === q.id && t.b === p.id),
                  ),
                );
                return (
                  p.v +
                  " → " +
                  s.nodes
                    .filter((_, j) => row[j])
                    .map((x) => x.v)
                    .join(", ") +
                  "    [ " +
                  row.map((t) => t?.label ?? "·").join(" ") +
                  " ]"
                );
              })
              .join("\n")}
          </pre>
        </details>
      )}
      <section className="controls">
        <h3>Operation complexity</h3>
        <div className="metrics">
          <span>
            Time <b>{complexity.time}</b>
          </span>
          <span>
            Auxiliary space <b>{complexity.space}</b>
          </span>
        </div>
        <p>{complexity.note}</p>
      </section>
      <details>
        <summary>Step-by-step code</summary>
        <div className="fields">
          <select value={lang} onChange={(e) => language(e.target.value)}>
            {["Pseudocode", "Python", "C"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(rendered.join("\n"));
              copy(true);
              setTimeout(() => copy(false), 1500);
            }}
          >
            <Copy size={14} />
            {copied ? "Copied" : "Copy code"}
          </button>
        </div>
        <pre>
          {rendered.map((line, j) => (
            <div
              key={j}
              className={
                j >= ranges[i][0] && j < ranges[i][1] ? "highlight" : ""
              }
            >
              {line}
            </div>
          ))}
        </pre>
      </details>
    </section>
  );
}
function App() {
  const [dark, theme] = useState(localStorage.theme === "dark"),
    [collapsed, collapse] = useState(false),
    [mobile, open] = useState(false);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);
  const nav = (label: string, k: number) => {
    const Icon = k < 0 ? LayoutGrid : icons[k];
    return (
      <NavLink
        end
        key={label}
        to={k < 0 ? "/" : "/" + slug(k)}
        onClick={() => {
          open(false);
          window.scrollTo(0, 0);
        }}
        title={label}
      >
        <Icon size={16} />
        <span>{label}</span>
        <small>{String(k + 2).padStart(2, "0")}</small>
      </NavLink>
    );
  };
  return (
    <div
      className={
        "shell " + (collapsed ? "collapsed " : "") + (mobile ? "open" : "")
      }
    >
      <aside>
        <div className="brand">
          <div className="logo">
            <Boxes size={25} />
          </div>
          <b>StructFlow</b>
        </div>
        <nav>
          <h5>WORKSPACE</h5>
          {nav("Overview", -1)}
          <h5>DATA STRUCTURES</h5>
          {names.map(nav)}
        </nav>
        <div className="sidefoot">
          <Braces size={16} />
          <span>Visualize. Interact. Understand.</span>
        </div>
      </aside>
      {mobile && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => open(false)}
        />
      )}
      <main>
        <header>
          <button
            aria-label="Toggle navigation"
            onClick={() =>
              innerWidth <= 760 ? open(!mobile) : collapse(!collapsed)
            }
          >
            <PanelLeft size={17} />
          </button>
          <i />
          <span>Studio</span>
          <ChevronRight size={13} />
          <Routes>
            <Route path="/" element={<b>Overview</b>} />
            {names.map((a, k) => (
              <Route key={a} path={slug(k)} element={<b>{a}</b>} />
            ))}
          </Routes>
          <button
            className="theme"
            aria-label="Switch theme"
            onClick={() => theme(!dark)}
          >
            {dark ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </header>
        <article>
          <Routes>
            <Route path="/" element={<Overview />} />
            {names.map((a, k) => (
              <Route
                key={a}
                path={slug(k)}
                element={<Studio key={k} k={k} />}
              />
            ))}
          </Routes>
        </article>
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig reducedMotion="user">
      <App />
    </MotionConfig>
  </BrowserRouter>,
);
