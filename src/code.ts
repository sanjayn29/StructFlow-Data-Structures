import type { Frame, Model } from "./engine";

// Produce executable, input-specific updates using a compact node table.
// Row zero represents NULL. Link fields hold row indices.
export function traceCode(frames: Frame[], language: string) {
  const ids = Array.from(
    new Set(frames.flatMap((f) => f.state.nodes.map((p) => p.id))),
  );
  const index = (id: number) => ids.indexOf(id) + 1;
  const c = language === "C",
    py = language === "Python";
  const lines: string[] = c
    ? [
        "#include <stdio.h>",
        "typedef struct { const char *value; int next, prev, left, right, slot, present; } Node;",
        "int main(void) {",
        `    Node node[${ids.length + 1}] = {0};`,
        `    int order[${Math.max(1, ids.length)}] = {0};`,
        "    int head = 0, tail = 0, front = 0;",
        `    const char *edge[${ids.length + 1}][${ids.length + 1}] = {0};`,
      ]
    : py
      ? [
          "from types import SimpleNamespace",
          `node = [SimpleNamespace() for _ in range(${ids.length + 1})]`,
          `order = [0] * ${Math.max(1, ids.length)}`,
          "edge = {}",
        ]
      : [];
  const ranges: number[][] = [];
  function fields(s: Model) {
    const m = new Map<string, string>();
    m.set("head", String(index(s.head)));
    m.set("tail", String(index(s.tail)));
    m.set("front", String(s.front));
    s.nodes.forEach((p, i) => {
      const name = "node[" + index(p.id) + "]";
      m.set("order[" + i + "]", String(index(p.id)));
      m.set(name + ".present", "1");
      m.set(name + ".value", JSON.stringify(p.v));
      m.set(name + ".slot", String(p.slot ?? -1));
    });
    for (const t of s.edges) {
      const key = (
        { next: "next", prev: "prev", L: "left", R: "right" } as Record<
          string,
          string
        >
      )[t.label];
      if (key) m.set("node[" + index(t.a) + "]." + key, String(index(t.b)));
      else
        m.set(
          "edge[" + index(t.a) + (py ? ", " : "][") + index(t.b) + "]",
          JSON.stringify(t.label),
        );
    }
    return m;
  }
  let previous = new Map<string, string>();
  for (const [i, frame] of frames.entries()) {
    const start = lines.length,
      current = fields(frame.state);
    lines.push(
      (c ? "    // " : py ? "# " : "") +
        (i + 1) +
        ". " +
        frame.message.replace(/[\r\n]/g, " "),
    );
    for (const key of new Set([...previous.keys(), ...current.keys()])) {
      const value = current.get(key) ?? "0";
      if (previous.get(key) === value) continue;
      lines.push(
        (c ? "    " : "") +
          key +
          (py || c ? " = " : " ← ") +
          value +
          (c ? ";" : ""),
      );
    }
    ranges.push([start, lines.length]);
    previous = current;
  }
  if (c) lines.push("    return 0;", "}");
  return { lines, ranges };
}
