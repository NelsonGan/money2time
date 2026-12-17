import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";

// money2time.com/assistants is the public guide the Claude, ChatGPT and Gemini
// directories read, and it says it lists every tool. The tools live in the
// cloud-sync Worker, so compare the page's tables with the Worker's list.
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const serverPath = "../../../cloudflare/workers/cloud-sync/src/mcp/server.ts";
// CI's Web job checks out apps/web only; verify.sh runs this on a full checkout.
const serverMissing = !existsSync(new URL(serverPath, import.meta.url));

test("the assistants page lists exactly the MCP server's tools", { skip: serverMissing && "the Worker's source is not checked out" }, () => {
  const server = read(serverPath);
  const page = read("../app/[locale]/assistants/page.tsx");
  const serverTools = [...server.matchAll(/\btool\(\s*'([a-z_]+)'/g)].map((match) => match[1]).sort();
  const pageTools = [...page.matchAll(/^\s*\["([a-z_]+)", "/gm)].map((match) => match[1]).sort();
  assert.ok(serverTools.length > 10, "the Worker's tool list was not found");
  assert.deepEqual(pageTools, serverTools);
});

test("privacy policy sections are numbered once each, in every language", () => {
  const dir = new URL("../../messages/", import.meta.url);
  for (const file of readdirSync(dir).filter((name) => name.endsWith(".json"))) {
    const privacy = JSON.parse(readFileSync(new URL(file, dir), "utf8")).privacy;
    if (!privacy?.sections) continue;
    const titles: string[] = [...privacy.sections.map((section: { title: string }) => section.title), privacy.contact.title];
    const numbers = titles.map((title) => /^(\d+)\./.exec(title)?.[1]).filter(Boolean).map(Number);
    assert.deepEqual(numbers, numbers.map((_, index) => index + 1), `${file}: ${titles.join(" | ")}`);
  }
});
