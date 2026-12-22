import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { posix } from "node:path";
import { test } from "node:test";

// The website's CI checks out only part of the repository, so a file of another
// app that is imported here has to be named there too, or main cannot deploy.
test("the workflow checks out, and runs for, every file imported from another app", () => {
  const web = new URL("../../", import.meta.url);
  const workflow = readFileSync(new URL("../../.github/workflows/web.yml", web), "utf8");
  const listed = (block: string) => [...block.matchAll(/^\s*(?:- '|\/)(apps\/[^'\s]+)'?$/gm)].map(([, path]) => path.replace(/\/\*\*$/, "/"));
  const [, push = "", pullRequest = "", rest = ""] = workflow.split(/^ {2}push:|^ {2}pull_request:|^ {2}workflow_dispatch:/m);
  const lists = { push: listed(push), pull_request: listed(pullRequest), "sparse-checkout": listed(rest) };

  const files = globSync("src/**/*.{ts,tsx}", { cwd: web }).map((file) => file.replaceAll("\\", "/"));
  let shared = 0;
  for (const file of files) {
    for (const [, path] of readFileSync(new URL(file, web), "utf8").matchAll(/ from "((?:\.\.\/)+(?:mobile|cloudflare)\/[^"]+)"/g)) {
      const target = posix.join("apps/web", posix.dirname(file), path);
      shared += 1;
      for (const [list, paths] of Object.entries(lists)) {
        // Only what a test reads does not need a deploy.
        if (list === "push" && file.includes(".test.")) continue;
        assert.ok(
          paths.some((entry) => target === entry || (entry.endsWith("/") && target.startsWith(entry))),
          `Add ${target}, which ${file} imports, to ${list} in .github/workflows/web.yml`,
        );
      }
    }
  }
  assert.ok(shared > 0);
});
