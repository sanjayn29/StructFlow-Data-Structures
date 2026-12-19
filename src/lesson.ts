export function costs(k: number, op: string) {
  let time = "O(n)",
    space = "O(1)",
    note =
      "n is the number of stored elements. Playback snapshots are excluded.";
  if (k === 0) {
    if (op === "Binary search") {
      time = "O(log n)";
      note =
        "The array is already sorted. Checking that precondition costs O(n).";
    } else if (["Access", "Update", "Delete end", "Insert end"].includes(op)) {
      time = "O(1)";
      note =
        "End insertion assumes spare capacity. Dynamic growth gives amortized O(1) insertion.";
    }
  }
  if (k >= 1 && k <= 3) {
    if (/beginning|Insert end/.test(op) || (k === 2 && op === "Delete end"))
      time = "O(1)";
    note =
      "Head and tail pointers are maintained. Interior positions require traversal." +
      (k === 2 ? " Each node also stores a previous pointer." : "");
  }
  if (k >= 4 && k <= 7) {
    time = op === "Clear" ? "O(n)" : "O(1)";
    note =
      k === 6
        ? "The next slot is computed modulo capacity."
        : "Assumes direct access to the relevant end.";
  }
  if (k === 8)
    note =
      "Worst case when keys collide. With uniform hashing and a bounded load factor, expected time is O(1).";
  if (k === 9 || k === 10) {
    if (/order/i.test(op))
      space = op === "Level order" ? "O(width)" : "O(height)";
    else if (k === 10) time = "O(height)";
    note = "Tree height can reach n. Keys are unique.";
  }
  if (k === 11) {
    time = op === "Peek" ? "O(1)" : op === "Build heap" ? "O(n)" : "O(log n)";
    note = "The heap is a complete binary tree stored in an array.";
  }
  if (k === 12) {
    time = /BFS|DFS/.test(op)
      ? "O(V × E)"
      : op === "Dijkstra"
        ? "O(E² log E + V × E)"
        : "O(V + E)";
    space = /BFS|DFS|Dijkstra/.test(op) ? "O(V + E)" : "O(V + E)";
    note =
      "This demonstration scans an edge list for neighbors. Dijkstra sorts pending entries before extraction.";
  }
  if (k === 13) {
    time = "O(L × E + W × L)";
    space = "O(L + output)";
    note =
      "L is word length, E is character links, and W is stored words. Prefix suggestions scan the word list.";
  }
  return { time, space, note };
}
