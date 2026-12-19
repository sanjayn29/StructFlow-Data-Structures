import { describe, it, expect } from "vitest";
import { sample, run, type Model } from "./engine";
const end = (
  k: number,
  s: Model,
  op: string,
  v = "25",
  i = 0,
  other = "",
  weight = 1,
) => run(k, s, op, v, i, other, weight).at(-1)!.state;
describe("structure operations", () => {
  for (const k of [1, 2, 3])
    it("maintains links for list " + k, () => {
      const start = sample(k),
        trace = run(k, start, "Insert at index", "25", 2),
        s = trace.at(-1)!.state;
      expect(s.nodes.map((x) => x.v)).toEqual(["10", "20", "25", "30"]);
      expect(start.nodes.length).toBe(3);
      s.nodes
        .slice(0, -1)
        .forEach((p, i) =>
          expect(
            s.edges.find((e) => e.a === p.id && e.label === "next")?.b,
          ).toBe(s.nodes[i + 1].id),
        );
      expect(trace.length).toBeGreaterThan(4);
      if (k === 3) expect(s.edges.find((e) => e.a === s.tail)?.b).toBe(s.head);
    });
  it("shifts cells and rejects unsorted binary search", () => {
    const s = end(0, sample(0), "Insert beginning", "55");
    expect(s.nodes[0].v).toBe("55");
    expect(() => run(0, s, "Binary search")).toThrow("ascending");
  });
  for (const [k, op, expected] of [
    [4, "Pop", "20"],
    [5, "Dequeue", "30"],
    [7, "Delete rear", "20"],
  ] as const)
    it(op, () => expect(end(k, sample(k), op).nodes.at(-1)?.v).toBe(expected));
  it("wraps circular queue slots", () => {
    let s = sample(6);
    s.capacity = 3;
    s = end(6, s, "Dequeue");
    s = end(6, s, "Enqueue");
    expect(s.nodes.at(-1)?.slot).toBe(0);
    expect(() => run(6, s, "Enqueue")).toThrow("Overflow");
  });
  it("probes beyond tombstones", () => {
    let s = sample(8);
    s.nodes = [];
    s.mode = "Linear probing";
    for (const v of ["1", "9", "17"]) s = end(8, s, "Insert", v);
    s = end(8, s, "Delete", "9");
    expect(end(8, s, "Insert", "17").nodes.length).toBe(2);
    expect(end(8, s, "Insert", "25").nodes.at(-1)?.slot).toBe(2);
  });
  it("deletes the BST root with two children", () => {
    const s = end(10, sample(10), "Delete", "50");
    expect(s.nodes[0].v).toBe("60");
    expect(run(10, s, "Inorder").at(-1)?.message).toContain(
      "20 → 30 → 40 → 60 → 70 → 80",
    );
  });
  it("rejects deleting non-leaves", () =>
    expect(() => run(9, sample(9), "Delete leaf", "50")).toThrow("leaf"));
  it("restores heap order", () => {
    const s = end(11, sample(11), "Insert", "2");
    expect(s.nodes[0].v).toBe("2");
    expect(end(11, s, "Extract root").nodes[0].v).toBe("10");
  });
  it("finds weighted paths", () =>
    expect(
      run(12, sample(12), "Dijkstra", "A", 0, "D").at(-1)?.message,
    ).toContain("A → B → C → D"));
  it("preserves shared trie prefixes", () => {
    const s = end(13, sample(13), "Delete word", "car");
    expect(s.words).toContain("care");
    expect(run(13, s, "Search word", "care").at(-1)?.message).toBe(
      "Word found.",
    );
  });
});
