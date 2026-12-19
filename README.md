# StructFlow
An interactive, frontend-only data structures studio built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, and Lucide.

## Run locally
Use Node.js 22.12 or later. From the project folder run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` for verification. Serve the production build with `npx vite preview`. On Vercel select the Vite preset and the dist output directory. The included rewrite supports direct navigation to structure pages.

## Classroom use
Choose a structure, select an operation, enter its arguments, and run it. Pause and use the step buttons to inspect intermediate states. Reset restores the sample and cancels playback. Each structure starts fresh when revisited. Theme preference persists locally.

## Implementation notes
The engine in src/engine.ts builds immutable execution snapshots from stable node IDs, explicit links and logical storage slots. Addresses are illustrative. Array positions are zero-based. Lists support repeated values. Trees, hash keys and graph labels are unique. Tries accept lowercase English letters and normalize uppercase input. Weighted paths require nonnegative weights. Changing capacity or collision resolution clears the affected storage. The studio targets small teaching examples. Snapshots add memory overhead beyond the textbook algorithm. The diagram scales to fit its canvas.

The code viewer provides a concrete trace for the current input. The Python and C views reconstruct the execution for those inputs using node-table, storage-slot and link assignments. General-purpose algorithm implementations live in src/engine.ts.

# 👨‍💻 Author

**Sanjay N**

🚀 Freelancer

🐙 Email: sanjayn29.aiml@gmail.com

🌐 Portfolio: https://sanjayn.me

💼 LinkedIn: https://linkedin.com/in/sanjayn29

---

## ⭐ Support

If you find this repository useful, please give it a ⭐ on GitHub.
