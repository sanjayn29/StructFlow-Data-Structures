export type Node = { id: number; v: string; slot?: number };
export type Edge = { a: number; b: number; label: string };
export type Model = {
  nodes: Node[];
  edges: Edge[];
  head: number;
  tail: number;
  front: number;
  capacity: number;
  mode: string;
  tombs: number[];
  words: string[];
};
export type Frame = {
  state: Model;
  active: number[];
  message: string;
  pointer: string;
};
let uid = 0;
const make = (v: string): Node => ({ id: ++uid, v });
export function sample(k: number, random = false): Model {
  const s: Model = {
    nodes: [],
    edges: [],
    head: -1,
    tail: -1,
    front: 0,
    capacity: 8,
    mode:
      k === 8
        ? "Chaining"
        : k === 11
          ? "Min heap"
          : k === 12
            ? "Undirected"
            : "Dynamic",
    tombs: [],
    words: [],
  };
  const vals =
    k === 13
      ? ["cat", "car", "care", "dog"]
      : k === 12
        ? ["A", "B", "C", "D"]
        : k === 10 || k === 9
          ? ["50", "30", "70", "20", "40", "60", "80"]
          : k === 0
            ? ["10", "20", "30", "40", "50"]
            : ["10", "20", "30"];
  vals.forEach((v, i) => {
    const value = random
      ? k === 13
        ? ["sun", "sea", "set", "map"][i]
        : k === 12
          ? String.fromCharCode(75 + i)
          : String(Number(v) + Math.floor(Math.random() * 8))
      : v;
    if (k === 13 || k === 8 || k === 10) {
      const f = run(k, s, k === 13 ? "Insert word" : "Insert", value);
      Object.assign(s, f.at(-1)!.state);
    } else {
      s.nodes.push(make(value));
    }
  });
  const n = s.nodes;
  if (k >= 1 && k <= 3) {
    s.head = n[0].id;
    s.tail = n.at(-1)!.id;
    n.forEach((p, i) => {
      if (i + 1 < n.length || k === 3)
        s.edges.push({ a: p.id, b: n[(i + 1) % n.length].id, label: "next" });
      if (k === 2 && i)
        s.edges.push({ a: p.id, b: n[i - 1].id, label: "prev" });
    });
  }
  if (k === 9 || k === 12)
    n.slice(1).forEach((p, i) =>
      s.edges.push({
        a: n[k === 9 ? Math.floor(i / 2) : i].id,
        b: p.id,
        label: k === 9 ? (i % 2 ? "R" : "L") : "1",
      }),
    );
  if (k === 6) n.forEach((p, i) => (p.slot = i));
  return s;
}
export function run(
  k: number,
  original: Model,
  op: string,
  value = "25",
  index = 0,
  other = "",
  weight = 1,
): Frame[] {
  const s = structuredClone(original),
    n = s.nodes,
    e = s.edges,
    f: Frame[] = [];
  const step = (message: string, active: number[] = [], pointer = "") =>
    f.push({ state: structuredClone(s), active, message, pointer });
  const fail = (msg: string): never => {
    throw Error(msg);
  };
  const find = (id: number) => n.find((p) => p.id === id)!;
  const edge = (a: number, label: string) =>
    e.find((t) => t.a === a && t.label === label);
  const link = (a: number, label: string, b?: number) => {
    const old = edge(a, label);
    if (old) e.splice(e.indexOf(old), 1);
    if (b !== undefined) e.push({ a, b, label });
    step(
      "Set " +
        find(a).v +
        "." +
        label +
        " to " +
        (b === undefined ? "NULL" : find(b).v) +
        ".",
      [a, ...(b === undefined ? [] : [b])],
      label,
    );
  };
  const remove = (p: Node) => {
    s.edges = s.edges.filter((t) => t.a !== p.id && t.b !== p.id);
    n.splice(n.indexOf(p), 1);
  };
  step("Begin " + op.toLowerCase() + ".");
  if (op === "Is empty" || op === "Is full") {
    step(
      op === "Is empty"
        ? n.length
          ? "Contains " + n.length + " elements."
          : "The structure is empty."
        : n.length >= s.capacity
          ? "Capacity reached."
          : "Space is available.",
    );
    return f;
  }
  if (op === "Clear") {
    s.nodes = [];
    s.edges = [];
    step("Remove all elements.");
    return f;
  }
  if (k < 13 && k !== 12 && (!value.trim() || !Number.isFinite(Number(value))))
    fail("Enter a finite number.");
  if (k < 12) value = String(Number(value));
  if (k < 8) {
    let i =
      /beginning|front/i.test(op) ||
      op === "Dequeue" ||
      (op === "Peek" && k === 6)
        ? 0
        : /end$|rear$|Pop|Peek|Push|Enqueue/i.test(op)
          ? n.length - (/delete|pop|peek/i.test(op) ? 1 : 0)
          : index;
    if (/search|Delete by value/i.test(op)) {
      if (op === "Binary search") {
        if (n.some((p, j) => j > 0 && +p.v < +n[j - 1].v))
          fail("Binary search requires ascending values.");
        let lo = 0,
          hi = n.length - 1;
        while (lo <= hi) {
          const mid = Math.floor((lo + hi) / 2);
          step(
            "Compare " + value + " with " + n[mid].v + ".",
            [n[mid].id],
            `low ${lo} · mid ${mid} · high ${hi}`,
          );
          if (n[mid].v === value) {
            step("Found at index " + mid, [n[mid].id]);
            return f;
          }
          if (+n[mid].v < +value) lo = mid + 1;
          else hi = mid - 1;
        }
        step("Value not found.");
        return f;
      }
      i = n.findIndex((p) => {
        step("Compare " + p.v + " with " + value, [p.id]);
        return p.v === value;
      });
      if (i < 0 || op !== "Delete by value") {
        step(
          i < 0 ? "Value not found." : "Found at index " + i,
          i < 0 ? [] : [n[i].id],
        );
        return f;
      }
    }
    if (/travers/i.test(op)) {
      const order: Node[] = [];
      if (k >= 1 && k <= 3) {
        const backward = op.startsWith("Backward"),
          visited = new Set<number>();
        let id: number | undefined = backward ? s.tail : s.head;
        while (id !== undefined && id >= 0 && !visited.has(id)) {
          visited.add(id);
          order.push(find(id));
          id = edge(id, backward ? "prev" : "next")?.b;
        }
      } else order.push(...n);
      order.forEach((p, j) =>
        step(
          "Visit " +
            order
              .slice(0, j + 1)
              .map((x) => x.v)
              .join(" → "),
          [p.id],
        ),
      );
      step("Traversal complete.");
      return f;
    }
    if (op === "Reverse") {
      for (let j = 0; j < n.length; j++) {
        const p = n[j];
        link(p.id, "next", n[j - 1]?.id);
        if (k === 2) link(p.id, "prev", n[j + 1]?.id);
        step(
          "Advance the pointers.",
          [p.id],
          `prev ${p.v} · current ${n[j + 1]?.v ?? "NULL"} · next ${n[j + 2]?.v ?? "NULL"}`,
        );
      }
      n.reverse();
      [s.head, s.tail] = [s.tail, s.head];
      step("Update head and tail.");
      return f;
    }
    const insert = /Insert|Push|Enqueue/.test(op);
    if (!Number.isInteger(i) || i < 0 || i > n.length - (insert ? 0 : 1))
      fail(
        !n.length
          ? "Underflow: the structure is empty."
          : "Index is outside the structure.",
      );
    const list = k >= 1 && k <= 3,
      prev = n[i - 1],
      next = n[i];
    if (list && (/index/.test(op) || (k === 1 && op === "Delete end")))
      n.slice(0, i).forEach((p) =>
        step("Follow the next pointer from " + p.v, [p.id], "current"),
      );
    if (insert) {
      if ((k === 4 || k === 6 || s.mode === "Fixed") && n.length >= s.capacity)
        fail("Overflow: capacity reached.");
      const p = make(value);
      if (k === 6) p.slot = (s.front + n.length) % s.capacity;
      if (k === 0)
        for (let j = n.length - 1; j >= i; j--) {
          n[j].slot = j + 1;
          step("Shift " + n[j].v + " to index " + (j + 1), [n[j].id]);
        }
      n.splice(i, 0, p);
      step("Create an element containing " + value, [p.id], "new");
      if (list) {
        link(p.id, "next", next?.id ?? (k === 3 ? n[0].id : undefined));
        if (prev) link(prev.id, "next", p.id);
        else {
          s.head = p.id;
          step("Update HEAD.", [p.id], "HEAD");
        }
        if (k === 2) {
          link(p.id, "prev", prev?.id);
          if (next) link(next.id, "prev", p.id);
        }
        if (!next) s.tail = p.id;
        if (k === 3 && !prev) link(s.tail, "next", p.id);
      }
    } else if (/Delete|Pop|Dequeue/.test(op)) {
      step("Select " + next.v + " for removal.", [next.id], "delete");
      if (list) {
        if (prev)
          link(
            prev.id,
            "next",
            n[i + 1]?.id ?? (k === 3 ? n[0].id : undefined),
          );
        else {
          s.head = n[1]?.id ?? -1;
          step("Advance HEAD.", n[1] ? [n[1].id] : [], "HEAD");
        }
        if (k === 2 && n[i + 1]) link(n[i + 1].id, "prev", prev?.id);
        if (!n[i + 1]) s.tail = prev?.id ?? -1;
        if (k === 3 && !prev && n.length > 1) link(s.tail, "next", s.head);
      }
      if (k === 0) n.forEach((p, j) => (p.slot = j));
      remove(next);
      step("Remove " + next.v + ".");
      if (k === 0)
        for (let j = i; j < n.length; j++) {
          n[j].slot = j;
          step("Shift " + n[j].v + " to index " + j, [n[j].id]);
        }
      if (k === 6) {
        const old = s.front;
        s.front = (s.front + 1) % s.capacity;
        step(
          "Advance FRONT: (" +
            old +
            " + 1) modulo " +
            s.capacity +
            " = " +
            s.front,
        );
      }
    } else {
      if (op === "Update") next.v = value;
      step("Value at index " + i + " is " + next.v, [next.id]);
      return f;
    }
    if (k === 0) n.forEach((p) => delete p.slot);
    step(op + " complete.");
    return f;
  }
  if (k === 8) {
    let slot = ((Number(value) % s.capacity) + s.capacity) % s.capacity;
    if (!Number.isInteger(slot)) fail("Use an integer key.");
    step("Hash " + value + " modulo " + s.capacity + " → bucket " + slot);
    let free = -1;
    for (let j = 0; j < s.capacity; j++, slot = (slot + 1) % s.capacity) {
      const bucket = n.filter((p) => p.slot === slot);
      step(
        "Inspect bucket " + slot,
        bucket.map((p) => p.id),
      );
      const p = bucket.find((x) => x.v === value);
      if (p) {
        if (op === "Delete") {
          remove(p);
          if (s.mode === "Linear probing") s.tombs.push(slot);
        }
        step(op === "Delete" ? "Key removed." : "Key already present.");
        return f;
      }
      if (!bucket.length && free < 0) free = slot;
      if (s.mode === "Chaining") {
        free = slot;
        break;
      }
      if (!bucket.length && !s.tombs.includes(slot)) break;
    }
    if (op === "Insert") {
      if (free < 0) fail("Hash table is full.");
      n.push({ ...make(value), slot: free });
      s.tombs = s.tombs.filter((x) => x !== free);
      step("Store key in bucket " + free);
    } else step("Key not found.");
    return f;
  }
  if (k === 13) {
    value = value.trim().toLowerCase();
    if (!/^[a-z]+$/.test(value)) fail("Enter a word using letters a–z.");
    if (!n.length) n.push(make("∅"));
    let p = n[0];
    const path = [p];
    for (const c of value) {
      let t = edge(p.id, c);
      if (!t) {
        if (op !== "Insert word") {
          step("Prefix not found.");
          return f;
        }
        const child = make(c);
        n.push(child);
        t = { a: p.id, b: child.id, label: c };
        e.push(t);
      }
      p = find(t.b);
      path.push(p);
      step("Follow character " + c, [p.id]);
    }
    if (op === "Insert word") {
      if (!s.words.includes(value)) s.words.push(value);
      p.slot = 1;
      step("Mark the end of " + value, [p.id]);
    } else if (op === "Delete word" && p.slot) {
      delete p.slot;
      s.words = s.words.filter((x) => x !== value);
      for (const q of path.reverse()) {
        if (q === n[0] || q.slot || s.edges.some((t) => t.a === q.id)) break;
        remove(q);
        step("Prune unused character " + q.v);
      }
    } else
      step(
        /Prefix|Autocomplete/.test(op)
          ? s.words.filter((x) => x.startsWith(value)).join(", ")
          : p.slot
            ? "Word found."
            : "No complete word here.",
        [p.id],
      );
    return f;
  }
  if (k === 11) {
    const better = (a: number, b: number) =>
      s.mode === "Min heap" ? +n[a].v < +n[b].v : +n[a].v > +n[b].v;
    const swap = (a: number, b: number) => {
      step("Compare " + n[a].v + " and " + n[b].v, [n[a].id, n[b].id]);
      [n[a], n[b]] = [n[b], n[a]];
      step("Swap positions.", [n[a].id, n[b].id]);
    };
    const down = (i: number) => {
      while (i * 2 + 1 < n.length) {
        let j = i * 2 + 1;
        if (j + 1 < n.length && better(j + 1, j)) j++;
        if (!better(j, i)) break;
        swap(i, j);
        i = j;
      }
    };
    if (op === "Insert") n.push(make(value));
    if (!n.length) fail("Heap is empty.");
    if (op === "Insert" || op === "Heapify up") {
      let i = n.length - 1;
      while (i && better(i, Math.floor((i - 1) / 2))) {
        const j = Math.floor((i - 1) / 2);
        swap(i, j);
        i = j;
      }
    } else if (op === "Extract root") {
      swap(0, n.length - 1);
      n.pop();
      down(0);
    } else if (op === "Build heap")
      for (let i = Math.floor(n.length / 2) - 1; i >= 0; i--) down(i);
    else if (op === "Heapify down") down(0);
    step(
      op === "Peek" ? "Root is " + n[0].v : op + " complete.",
      n.length ? [n[0].id] : [],
    );
    return f;
  }
  if (k === 12) {
    const p = n.find((x) => x.v === value),
      q = n.find((x) => x.v === other);
    if (op === "Add vertex") {
      if (!value.trim() || p) fail("Choose a unique vertex label.");
      n.push(make(value));
      step("Add vertex " + value);
      return f;
    }
    if (!p) throw Error("Choose an existing starting vertex.");
    if (op === "Delete vertex") remove(p);
    else if (/edge/.test(op)) {
      if (!q) throw Error("Choose an existing destination.");
      s.edges = e.filter(
        (t) =>
          !(
            (t.a === p.id && t.b === q.id) ||
            (s.mode === "Undirected" && t.b === p.id && t.a === q.id)
          ),
      );
      if (op === "Add edge") {
        if (!Number.isFinite(weight)) fail("Enter a finite weight.");
        s.edges.push({ a: p.id, b: q.id, label: String(weight) });
      }
    } else {
      if (op === "Dijkstra" && e.some((t) => +t.label < 0))
        fail("Dijkstra requires nonnegative weights.");
      const pending = [p.id],
        seen = new Set<number>(),
        dist = new Map([[p.id, 0]]),
        parent = new Map<number, number>();
      while (pending.length) {
        if (op === "Dijkstra")
          pending.sort((a, b) => dist.get(a)! - dist.get(b)!);
        const id = op === "DFS" ? pending.pop()! : pending.shift()!;
        if (seen.has(id)) continue;
        seen.add(id);
        for (const t of e) {
          const b =
            t.a === id ? t.b : s.mode === "Undirected" && t.b === id ? t.a : -1;
          if (b < 0 || seen.has(b)) continue;
          const d = dist.get(id)! + Number(t.label);
          if (op !== "Dijkstra" || d < (dist.get(b) ?? Infinity)) {
            pending.push(b);
            dist.set(b, d);
            parent.set(b, id);
          }
        }
        step(
          (op === "Dijkstra"
            ? "Distances: " +
              n.map((x) => x.v + " " + (dist.get(x.id) ?? "∞")).join(", ") +
              ". "
            : "") +
            "Visited " +
            [...seen].map((x) => find(x).v).join(" → ") +
            ". " +
            (op === "DFS" ? "Stack" : op === "BFS" ? "Queue" : "Pending") +
            ": " +
            pending.map((x) => find(x).v).join(", "),
          [id],
        );
      }
      if (op === "Dijkstra") {
        const path = [];
        let id = q?.id;
        while (id !== undefined && dist.has(id)) {
          path.unshift(find(id).v);
          id = parent.get(id);
        }
        step(
          "Distances: " +
            n.map((x) => x.v + " " + (dist.get(x.id) ?? "∞")).join(", ") +
            ". Path: " +
            (path.join(" → ") || "No destination reached"),
        );
      }
      return f;
    }
    step(op + " complete.");
    return f;
  }
  const child = (id: number, l: string) => {
    const t = edge(id, l);
    return t ? find(t.b) : undefined;
  };
  if (/order/i.test(op)) {
    const out: string[] = [];
    const visit = (p: Node) => {
      out.push(p.v);
      step("Traversal: " + out.join(" → "), [p.id]);
    };
    const stack: string[] = [];
    const walk = (p?: Node) => {
      if (!p) return;
      stack.push(p.v);
      step("Enter subtree. Recursion stack: " + stack.join(" → "), [p.id]);
      if (op === "Preorder") visit(p);
      walk(child(p.id, "L"));
      if (op === "Inorder") visit(p);
      walk(child(p.id, "R"));
      if (op === "Postorder") visit(p);
      stack.pop();
    };
    if (op === "Level order") {
      const queue = n.slice(0, 1);
      while (queue.length) {
        const p = queue.shift()!;
        visit(p);
        for (const t of e.filter((t) => t.a === p.id)) queue.push(find(t.b));
        step(
          "Queue: " +
            (queue.map((x) => x.v).join(" → ") || "empty") +
            ". Traversal: " +
            out.join(" → "),
          [p.id],
        );
      }
    } else walk(n[0]);
    return f;
  }
  if (k === 9) {
    if (op === "Delete leaf") {
      const p = n.find((x) => x.v === value);
      if (!p || e.some((t) => t.a === p.id))
        throw Error("Choose an existing leaf.");
      remove(p);
    } else {
      const p = n.find((x) => x.v === other),
        l = op === "Add left" ? "L" : "R";
      if (n.some((x) => x.v === value)) fail("Choose a unique value.");
      if (n.length && (!p || edge(p.id, l)))
        fail("Choose a parent with an available child position.");
      const q = make(value);
      n.push(q);
      if (p) link(p.id, l, q.id);
    }
    step(op + " complete.");
    return f;
  }
  let p: Node | undefined = n[0],
    parent: Node | undefined,
    l = "L";
  while (p) {
    step("Inspect " + p.v, [p.id]);
    if (op === "Minimum" || op === "Maximum") {
      l = op === "Minimum" ? "L" : "R";
      if (!child(p.id, l)) {
        step(op + " is " + p.v, [p.id]);
        return f;
      }
    } else if (p.v === value) break;
    else l = +value < +p.v ? "L" : "R";
    parent = p;
    p = child(p.id, l);
  }
  if (op === "Insert") {
    if (p) fail("Duplicate values are excluded.");
    const q = make(value);
    n.push(q);
    if (parent) link(parent.id, l, q.id);
  } else if (!p) {
    step("Value not found.");
    return f;
  } else if (op === "Delete") {
    let left = child(p.id, "L"),
      right = child(p.id, "R");
    if (left && right) {
      let q = right;
      while (child(q.id, "L")) {
        q = child(q.id, "L")!;
        step("Locate inorder successor.", [q.id]);
      }
      p.v = q.v;
      step("Replace with successor " + q.v, [p.id, q.id]);
      p = q;
      left = undefined;
      right = child(q.id, "R");
    }
    const sub = left ?? right,
      incoming = e.find((t) => t.b === p!.id);
    if (incoming && sub) incoming.b = sub.id;
    if (!incoming && sub) {
      n.splice(n.indexOf(sub), 1);
      n.unshift(sub);
    }
    remove(p);
  }
  step(op === "Search" ? "Found " + value : op + " complete.");
  return f;
}
