import assert from "node:assert/strict";
import { test } from "node:test";

import { CSRF_HEADER } from "./csrf.ts";
import { handleAlbumApi, SESSION_COOKIE, type Upstream } from "./server.ts";

const ORIGIN = "https://group.money2time.com";
const CODE = "AbCdEfGhIjKlMnOpQrSt_-12";

/** A stand-in for the cloud-sync Worker that records every call. */
function worker(answer: (path: string, init: RequestInit) => Response = () => Response.json({ ok: true })) {
  const calls: { path: string; init: RequestInit; body: unknown; auth: string | null }[] = [];
  const upstream: Upstream = async (path, init) => {
    const headers = new Headers(init.headers);
    calls.push({ path, init, body: init.body ? JSON.parse(String(init.body)) : null, auth: headers.get("authorization") });
    return answer(path, init);
  };
  return { calls, upstream };
}

const request = (path: string, init: { method?: string; body?: unknown; cookie?: string | null; csrf?: boolean; origin?: string } = {}) =>
  new Request(`${ORIGIN}${path}`, {
    method: init.method ?? "GET",
    headers: {
      ...(init.cookie === null ? {} : { cookie: `${SESSION_COOKIE}=${init.cookie ?? "tok"}` }),
      ...(init.csrf === false || !init.method || init.method === "GET" ? {} : { [CSRF_HEADER]: "1" }),
      ...(init.origin ? { origin: init.origin } : {}),
      ...(init.body !== undefined ? { "content-type": "application/json" } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });

test("a write without the site's header, or from another origin, is refused before the Worker", async () => {
  const { calls, upstream } = worker();
  const noHeader = await handleAlbumApi(request("/api/albums/abcdef123456/write", { method: "POST", body: { rows: [] }, csrf: false }), upstream);
  assert.equal(noHeader.status, 403);
  const elsewhere = await handleAlbumApi(request("/api/albums/abcdef123456/write", { method: "POST", body: { rows: [] }, origin: "https://evil.example" }), upstream);
  assert.equal(elsewhere.status, 403);
  assert.equal(calls.length, 0);
});

test("signing in keeps the Worker's token in an HttpOnly cookie, never in the answer", async () => {
  const { calls, upstream } = worker(() => Response.json({ token: "secret-token", user: { id: "u1", email: "a@b.c", name: "Ann" } }));
  const res = await handleAlbumApi(request("/api/session/email", { method: "POST", body: { email: "a@b.c", otp: "123456" }, cookie: null }), upstream);
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.ok(!body.includes("secret-token"));
  const cookie = res.headers.get("set-cookie") ?? "";
  assert.match(cookie, new RegExp(`^${SESSION_COOKIE}=secret-token;`));
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);
  assert.match(cookie, /Secure/);
  assert.equal(calls[0].path, "/api/auth/sign-in/email-otp");
  assert.equal(calls[0].auth, null);
});

test("Apple sign-in hands the Worker the ID token, the raw nonce and a first sign-in's name", async () => {
  const { calls, upstream } = worker(() => Response.json({ token: "t", user: { id: "u1", email: "x@privaterelay.appleid.com", name: "Ann Lee" } }));
  const res = await handleAlbumApi(request("/api/session/apple", { method: "POST", body: { idToken: "jwt", nonce: "n1", firstName: "Ann", lastName: "Lee" }, cookie: null }), upstream);
  assert.equal(res.status, 200);
  assert.equal(calls[0].path, "/api/auth/sign-in/social");
  assert.deepEqual(calls[0].body, { provider: "apple", idToken: { token: "jwt", nonce: "n1", user: { name: { firstName: "Ann", lastName: "Lee" } } } });

  await handleAlbumApi(request("/api/session/apple", { method: "POST", body: { idToken: "jwt", nonce: "n2" }, cookie: null }), upstream);
  assert.deepEqual(calls[1].body, { provider: "apple", idToken: { token: "jwt", nonce: "n2" } });

  const noNonce = await handleAlbumApi(request("/api/session/apple", { method: "POST", body: { idToken: "jwt" }, cookie: null }), upstream);
  assert.equal(noNonce.status, 400);
  assert.equal(calls.length, 2);
});

test("calls carry the cookie's session as a bearer token, and writes are stamped as the website's", async () => {
  const { calls, upstream } = worker();
  await handleAlbumApi(request("/api/albums/abcdef123456/write", { method: "POST", body: { rows: [{ table: "album_expenses", row: {} }], via: "phone", action: "join" } }), upstream);
  assert.equal(calls[0].path, "/v1/ledgers/abcdef123456/album");
  assert.equal(calls[0].auth, "Bearer tok");
  assert.deepEqual(calls[0].body, { action: "write", rows: [{ table: "album_expenses", row: {} }], via: "web" });
});

test("only the album routes reach the Worker", async () => {
  const { calls, upstream } = worker();
  for (const [method, path] of [
    ["POST", "/api/albums/abcdef123456/credentials"],
    ["DELETE", "/api/albums/abcdef123456"],
    ["GET", "/api/account"],
    ["POST", "/api/sync/credentials"],
    ["GET", "/api/albums/abcdef123456/media/receipts/x.jpg"],
    ["GET", "/api/albums/abcdef123456/media/album-covers/%E0%A4%A.jpg"],
  ]) {
    const res = await handleAlbumApi(request(path, { method, body: method === "GET" ? undefined : {} }), upstream);
    assert.equal(res.status, 404, `${method} ${path}`);
  }
  assert.equal(calls.length, 0);
});

test("joining checks the link is an album's, accepts it, then joins under the chosen name", async () => {
  const { calls, upstream } = worker((path) =>
    path === `/v1/invites/${CODE}` ? Response.json({ kind: "album" }) : path.endsWith("/accept") ? Response.json({ ledger: { id: "abcdef123456" } }) : Response.json({ rows: [] }),
  );
  const res = await handleAlbumApi(request(`/api/invites/${CODE}/join`, { method: "POST", body: { name: "Tess" } }), upstream);
  assert.deepEqual(await res.json(), { album: { id: "abcdef123456" } });
  assert.deepEqual(
    calls.map((call) => call.path),
    [`/v1/invites/${CODE}`, `/v1/invites/${CODE}/accept`, "/v1/ledgers/abcdef123456/album"],
  );
  assert.deepEqual(calls[1].body, { albums: true });
  assert.deepEqual(calls[2].body, { action: "join", name: "Tess", via: "web" });

  const ledger = worker((path) => (path === `/v1/invites/${CODE}` ? Response.json({ kind: "ledger" }) : Response.json({})));
  const refused = await handleAlbumApi(request(`/api/invites/${CODE}/join`, { method: "POST", body: { name: "Tess" } }), ledger.upstream);
  assert.equal(refused.status, 409);
  assert.equal(ledger.calls.length, 1);
});

test("a session the Worker no longer knows clears the cookie", async () => {
  const { upstream } = worker(() => Response.json({ error: "unauthorized" }, { status: 401 }));
  const res = await handleAlbumApi(request("/api/albums"), upstream);
  assert.equal(res.status, 401);
  assert.match(res.headers.get("set-cookie") ?? "", /Max-Age=0/);
});

test("a busy group is asked once more to put the new member on its list", async () => {
  let joins = 0;
  const { calls, upstream } = worker((path) => {
    if (path === `/v1/invites/${CODE}`) return Response.json({ kind: "album" });
    if (path.endsWith("/accept")) return Response.json({ ledger: { id: "abcdef123456" } });
    joins += 1;
    return joins === 1 ? Response.json({ error: "busy" }, { status: 409 }) : Response.json({ rows: [] });
  });
  const res = await handleAlbumApi(request(`/api/invites/${CODE}/join`, { method: "POST", body: { name: "Tess" } }), upstream);
  assert.equal(res.status, 200);
  assert.equal(calls.filter((call) => call.path === "/v1/ledgers/abcdef123456/album").length, 2);
});

test("a session cookie that cannot be decoded is no session", async () => {
  const { calls, upstream } = worker();
  const res = await handleAlbumApi(request("/api/albums", { cookie: "%E0" }), upstream);
  assert.equal(res.status, 401);
  assert.equal(calls.length, 0);
});

test("an album read passes on the stamp of the last one, and nothing else", async () => {
  const { calls, upstream } = worker();
  await handleAlbumApi(request("/api/albums/abcdef123456?since=1763190000123"), upstream);
  await handleAlbumApi(request("/api/albums/abcdef123456?since=1;drop"), upstream);
  await handleAlbumApi(request("/api/albums/abcdef123456"), upstream);
  assert.deepEqual(
    calls.map((call) => call.path),
    ["/v1/ledgers/abcdef123456/album?since=1763190000123", "/v1/ledgers/abcdef123456/album", "/v1/ledgers/abcdef123456/album"],
  );
});

test("a write passes on each row's base and a payment's money stamp, and only a stamp of its shape", async () => {
  const { calls, upstream } = worker();
  const rows = [{ table: "album_expenses", row: { id: "b1" }, base: "abc.1.dev" }];
  const moneyBase = "0123456789abcdef0123456789abcdef";
  await handleAlbumApi(request("/api/albums/abcdef123456/write", { method: "POST", body: { rows, moneyBase } }), upstream);
  await handleAlbumApi(request("/api/albums/abcdef123456/write", { method: "POST", body: { rows, moneyBase: "x" } }), upstream);
  assert.deepEqual(calls[0].body, { action: "write", rows, moneyBase, via: "web" });
  assert.deepEqual(calls[1].body, { action: "write", rows, via: "web" });
});

test("the page putting the user back on the list joins as the app does, so nobody already on it is renamed", async () => {
  const { calls, upstream } = worker();
  await handleAlbumApi(request("/api/albums/abcdef123456/join", { method: "POST", body: { name: "Tess.lim" } }), upstream);
  assert.deepEqual(calls[0].body, { action: "join", name: "Tess.lim" });
});

test("an album read is passed through as the Worker sent it; a refusal is still read", async () => {
  const text = '{"album":{"id":"abcdef123456"},"rows":[],"stamp":"5"}';
  const { upstream } = worker(() => new Response(text, { headers: { "Content-Type": "application/json" } }));
  const res = await handleAlbumApi(request("/api/albums/abcdef123456"), upstream);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "no-store");
  assert.equal(await res.text(), text);
  const busy = worker(() => Response.json({ error: "busy", secret: "x" }, { status: 409 }));
  const refused = await handleAlbumApi(request("/api/albums/abcdef123456"), busy.upstream);
  assert.equal(refused.status, 409);
  assert.deepEqual(await refused.json(), { error: "busy" });
});

test("MCP access changes require the signed-in cookie and CSRF header and never forward row values", async () => {
  const { calls, upstream } = worker();
  const decision = { kind: "connections", action: "set_mode", id: "abc", account: "u", mode: "full" };
  const post = { method: "POST", body: { ...decision, values: { amount: 500 } } };
  assert.equal((await handleAlbumApi(request("/api/mcp", { ...post, csrf: false }), upstream)).status, 403);
  assert.equal((await handleAlbumApi(request("/api/mcp", { ...post, cookie: null }), upstream)).status, 401);
  assert.equal((await handleAlbumApi(request("/api/mcp", post), upstream)).status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].auth, "Bearer tok");
  assert.equal(calls[0].path, "/v1/mcp");
  assert.deepEqual(calls[0].body, decision);
});

test("the reviewers' sample account signs in with a password through the Worker's password route", async () => {
  const { calls, upstream } = worker(() => Response.json({ token: "pw-token", user: { id: "u1", email: "sample@money2time.com", name: "Sample" } }));
  const res = await handleAlbumApi(request("/api/session/password", { method: "POST", body: { email: "sample@money2time.com", password: "long enough secret" }, cookie: null }), upstream);
  assert.equal(res.status, 200);
  assert.ok(!(await res.text()).includes("pw-token"));
  assert.match(res.headers.get("set-cookie") ?? "", new RegExp(`^${SESSION_COOKIE}=pw-token;`));
  assert.equal(calls[0].path, "/api/auth/sign-in/email");
  assert.deepEqual(calls[0].body, { email: "sample@money2time.com", password: "long enough secret" });
  const missing = await handleAlbumApi(request("/api/session/password", { method: "POST", body: { email: "sample@money2time.com" }, cookie: null }), upstream);
  assert.equal(missing.status, 400);
  assert.equal(calls.length, 1);
});
