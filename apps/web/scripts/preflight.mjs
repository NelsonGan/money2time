// Runs before `pnpm run dev` and `pnpm run build` (the pre* scripts in
// package.json) and stops on the two setups that break this website silently.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const problems = [];

// A symlinked node_modules (shared from another checkout) makes Vite resolve
// packages outside this app, and the build fails or bundles the wrong copy.
const modules = path.join(root, "node_modules");
if (fs.existsSync(modules) && fs.lstatSync(modules).isSymbolicLink()) {
  problems.push("node_modules is a symlink. Remove it and run `pnpm install --frozen-lockfile --filter ./apps/web...`.");
}

// Vite reads .env.local for production builds too, so a local URL there ships.
const envLocal = path.join(root, ".env.local");
if (fs.existsSync(envLocal)) {
  const local = fs
    .readFileSync(envLocal, "utf8")
    .split("\n")
    .filter((line) => /^\s*NEXT_PUBLIC_\w+\s*=.*\b(localhost|127\.0\.0\.1|0\.0\.0\.0)\b/.test(line));
  if (local.length) {
    problems.push(
      `.env.local points at a local server (${local.map((l) => l.split("=")[0].trim()).join(", ")}). ` +
        "Move it to .env.development.local, which production builds ignore.",
    );
  }
}

if (problems.length) {
  console.error(`apps/web preflight failed:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
