import { useId, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type Frame } from "./engine";
export function Diagram({
  k,
  frame,
  mini = false,
}: {
  k: number;
  frame: Frame;
  mini?: boolean;
}) {
  const marker = useId().replaceAll(":", ""),
    s = frame.state,
    n = s.nodes,
    linear = k < 6 || k === 7,
    tree = [9, 10, 11, 13].includes(k),
    ring = k === 3 || k === 6 || k === 12;
  const dx = k === 0 ? 48 : 88,
    rows = k === 4 ? n.length : k === 8 ? s.capacity : 1,
    cols = Math.max(n.length, 1);
  let w = linear && k !== 4 && k !== 3 ? Math.max(240, cols * dx + 70) : 360,
    h = linear && k !== 3 ? 145 : 250;
  const pos = new Map<number, [number, number]>(),
    [drag, setDrag] = useState<Record<number, [number, number]>>({});
  const edges =
    k === 11
      ? n
          .slice(1)
          .map((p, i) => ({ a: n[Math.floor(i / 2)].id, b: p.id, label: "" }))
      : s.edges;
  if (tree) {
    let leaf = 0,
      depth = 0;
    function place(id: number, d: number): number {
      depth = Math.max(depth, d);
      const children = edges.filter((e) => e.a === id);
      if (k === 9 || k === 10) children.sort((a,b) => a.label.localeCompare(b.label));
      const xs = children.map((e) => place(e.b, d + 1));
      const x = xs.length ? (xs[0] + xs.at(-1)!) / 2 : 45 + leaf++ * 80;
      pos.set(id, [x, 36 + d * 65]);
      return x;
    }
    if (n[0]) place(n[0].id, 0);
    w = Math.max(90, leaf * 80 + 10);
    h = 80 + depth * 65;
  }
  if (k === 4) h = rows * 42 + 48;
  if (k === 8) {
    h = rows * 35 + 28;
    w = Math.max(
      260,
      Math.max(...n.map((p) => n.filter((q) => q.slot === p.slot).length), 0) *
        60 +
        100,
    );
  }
  const circle = (i: number, total: number): [number, number] => [
    180 + 115 * Math.cos((i * 2 * Math.PI) / total - Math.PI / 2),
    125 + 84 * Math.sin((i * 2 * Math.PI) / total - Math.PI / 2),
  ];
  n.forEach((p, i) => {
    if (!tree)
      pos.set(
        p.id,
        k === 8
          ? [
              100 + 55 * n.slice(0, i).filter((q) => q.slot === p.slot).length,
              28 + p.slot! * 35,
            ]
          : k === 4
            ? [180, h - 35 - i * 42]
            : ring
              ? (drag[p.id] ??
                circle(k === 6 ? p.slot! : i, k === 6 ? s.capacity : n.length))
              : [
                  (w - (cols - 1) * dx) / 2 +
                    (k === 0 ? (p.slot ?? i) : i) * dx,
                  70,
                ],
      );
  });
  const bounds = frame.pointer.match(/low (\d+) · mid (\d+) · high (\d+)/);
  const ink = "var(--diagram,#517d73)",
    bg = "var(--cell,#e1eee9)",
    r = tree || k === 12 ? 18 : 24;
  return (
    <svg
      className="diagram"
      viewBox={`0 0 ${w} ${h}`}
      role="img"
      aria-label="Data structure diagram"
    >
      <defs>
        <marker
          id={marker}
          viewBox="0 0 6 6"
          refX="5"
          refY="3"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M0 0 L6 3 L0 6" fill="none" stroke={ink} />
        </marker>
      </defs>
      {k === 8 &&
        Array.from({ length: s.capacity }, (_, i) => (
          <text key={i} x="25" y={33 + i * 35}>
            [{i}] {s.tombs.includes(i) ? "†" : ""}
          </text>
        ))}
      {k === 6 &&
        Array.from({ length: s.capacity }, (_, i) => {
          const [x, y] = circle(i, s.capacity);
          return (
            <g key={i}>
              <rect
                x={x - 24}
                y={y - 15}
                width="48"
                height="30"
                rx="6"
                fill="none"
                stroke={ink}
                strokeDasharray="3 3"
              />
              <text x={x} y={y - 20}>
                {i}
              </text>
            </g>
          );
        })}
      {edges.map((t) => {
        const a = pos.get(t.a),
          b = pos.get(t.b);
        if (!a || !b) return null;
        const angle = Math.atan2(b[1] - a[1], b[0] - a[0]),
          x = Math.cos(angle),
          y = Math.sin(angle),
          offset = k === 2 ? 5 : 0;
        return (
          <g key={t.a + "-" + t.label + "-" + t.b}>
            <motion.path
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              d={
                t.a === t.b
                  ? `M${a[0] - 15} ${a[1] - 14} q15 -45 30 0`
                  : `M${a[0] + x * r - y * offset} ${a[1] + y * r + x * offset} L${b[0] - x * (r + 3) - y * offset} ${b[1] - y * (r + 3) + x * offset}`
              }
              stroke={ink}
              strokeWidth="1.6"
              fill="none"
              markerEnd={
                tree || (k === 12 && s.mode === "Undirected")
                  ? undefined
                  : "url(#" + marker + ")"
              }
            />
            {k === 12 && (
              <text x={(a[0] + b[0]) / 2 + 8} y={(a[1] + b[1]) / 2 - 6}>
                {t.label}
              </text>
            )}
          </g>
        );
      })}
      <AnimatePresence>
        {n.map((p, i) => {
          const [x, y] = pos.get(p.id) ?? [40, 40],
            active = frame.active.includes(p.id),
            list = k >= 1 && k <= 3,
            tag = list
              ? [s.head === p.id ? "HEAD" : "", s.tail === p.id ? "TAIL" : ""]
                  .filter(Boolean)
                  .join("/")
              : k === 4 && i === n.length - 1
                ? "TOP"
                : k === 5 || k === 6 || k === 7
                  ? [i === 0 ? "FRONT" : "", i === n.length - 1 ? "REAR" : ""]
                      .filter(Boolean)
                      .join("/")
                  : k === 0
                    ? String(p.slot ?? i)
                    : "";
          return (
            <motion.g
              key={p.id}
              initial={{ x, y: y - 8, opacity: 0 }}
              animate={{ x, y, opacity: 1 }}
              exit={{ opacity: 0, y: y - 16 }}
              transition={{ duration: 0.28 }}
              onPointerDown={(ev) => {
                if (k === 12 && !mini)
                  ev.currentTarget.setPointerCapture(ev.pointerId);
              }}
              onPointerMove={(ev) => {
                if (
                  k !== 12 ||
                  !ev.currentTarget.hasPointerCapture(ev.pointerId)
                )
                  return;
                const svg = ev.currentTarget.ownerSVGElement!,
                  pt = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(
                    svg.getScreenCTM()!.inverse(),
                  );
                setDrag({
                  ...drag,
                  [p.id]: [
                    Math.max(20, Math.min(w - 20, pt.x)),
                    Math.max(20, Math.min(h - 20, pt.y)),
                  ],
                });
              }}
            >
              {tree || k === 12 ? (
                <circle
                  r={r}
                  fill={active ? "#ffdb88" : bg}
                  stroke={ink}
                  strokeWidth={active ? 3 : 1.5}
                />
              ) : (
                <rect
                  x="-24"
                  y="-16"
                  width="48"
                  height="32"
                  rx={k === 0 ? 3 : 5}
                  fill={
                    active
                      ? frame.pointer === "delete"
                        ? "#ffadac"
                        : frame.pointer === "new"
                          ? "#92e9bd"
                          : "#ffdb88"
                      : bg
                  }
                  stroke={ink}
                  strokeWidth={active ? 3 : 1.4}
                />
              )}
              {list && (
                <>
                  <path
                    d={k === 2 ? "M-13 -16v32 M13 -16v32" : "M10 -16v32"}
                    stroke={ink}
                  />
                  <circle cx="18" r="2" fill={ink} />
                </>
              )}
              <text y={-25}>
                {bounds
                  ? [
                      i === +bounds[1] ? "low" : "",
                      i === +bounds[2] ? "mid" : "",
                      i === +bounds[3] ? "high" : "",
                    ]
                      .filter(Boolean)
                      .join("/")
                  : ""}
              </text>
              {bounds && (i < +bounds[1] || i > +bounds[3]) && (
                <rect
                  x={-24}
                  y={-16}
                  width={48}
                  height={32}
                  fill="#b9bfc2"
                  opacity={0.65}
                />
              )}
              <text x={list && k !== 2 ? -6 : 0} y="5" className="val">
                {p.v}
                {k === 13 && p.slot ? "*" : ""}
              </text>
              <text y="34">{tag}</text>
              {!mini && list && (
                <text y="-24">{"0x" + (0x100 + p.id * 12).toString(16)}</text>
              )}
              {active && (
                <text y="49">
                  {bounds ? "compare" : frame.pointer || "active"}
                </text>
              )}
              {list &&
                k !== 3 &&
                !s.edges.some((t) => t.a === p.id && t.label === "next") && (
                  <text x="42" y="-7" style={{ fontSize: 9 }}>
                    NULL
                  </text>
                )}
            </motion.g>
          );
        })}
      </AnimatePresence>
      {!n.length && (
        <text x={w / 2} y={h / 2}>
          Empty structure
        </text>
      )}
    </svg>
  );
}
