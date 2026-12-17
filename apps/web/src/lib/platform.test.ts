import assert from "node:assert/strict";
import { test } from "node:test";

import {
  apiAllowed,
  GROUPS_HOST_PATTERN,
  GROUPS_ORIGIN,
  isGroupsHost,
  isMcpHost,
  isProductionHost,
  MCP_HOST_PATTERN,
  MCP_ORIGIN,
  movedMcpPath,
} from "./platform.ts";

test("group.money2time.com is the groups host", () => {
  assert.equal(GROUPS_ORIGIN, "https://group.money2time.com");
  assert.ok(isProductionHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.localhost"));
  // The dot matters: a name that only starts with "group" is not the groups host.
  assert.ok(!isGroupsHost("groupx.example.org"));
  assert.ok(!isGroupsHost("www.money2time.com"));
});

test("the groups host's security headers match the groups host only", () => {
  const matches = (host: string) => new RegExp(`^(?:${GROUPS_HOST_PATTERN})$`).test(host);
  assert.ok(matches(new URL(GROUPS_ORIGIN).hostname));
  assert.ok(matches("group.localhost"));
  for (const host of ["groupx.example.org", "www.money2time.com", "app.money2time.com", "money2time.com"]) {
    assert.ok(!matches(host), host);
  }
});

test("mcp.money2time.com is the MCP host, and its headers match it only", () => {
  assert.equal(MCP_ORIGIN, "https://mcp.money2time.com");
  assert.ok(isMcpHost("mcp.money2time.com"));
  assert.ok(isMcpHost("mcp.localhost"));
  assert.ok(!isGroupsHost("mcp.money2time.com"));
  const matches = (host: string) => new RegExp(`^(?:${MCP_HOST_PATTERN})$`).test(host);
  assert.ok(matches(new URL(MCP_ORIGIN).hostname));
  for (const host of ["group.money2time.com", "www.money2time.com", "app.money2time.com", "money2time.com"]) {
    assert.ok(!matches(host), host);
    assert.ok(!isMcpHost(host), host);
  }
});

test("the groups host's old MCP pages move to the MCP host", () => {
  const id = "a1".repeat(32);
  assert.equal(movedMcpPath("/mcp"), "/");
  assert.equal(movedMcpPath("/mcp/"), "/");
  assert.equal(movedMcpPath(`/mcp/connect/${id}`), `/connect/${id}`);
  for (const path of ["/", "/mcp/connect/nothex", `/mcp/connect/${id}/x`, "/a/abc12345", "/join/abc"]) {
    assert.equal(movedMcpPath(path), null, path);
  }
});

test("the MCP host's API is signing in and the MCP decisions, and those only there", () => {
  for (const path of ["/api/session", "/api/session/google", "/api/session/email-code", "/api/mcp"]) {
    assert.ok(apiAllowed("mcp.money2time.com", path), path);
  }
  for (const path of ["/api/albums", "/api/albums/abc12345", "/api/invites/abc/join"]) {
    assert.ok(!apiAllowed("mcp.money2time.com", path), path);
    assert.ok(apiAllowed("group.money2time.com", path), path);
  }
  assert.ok(apiAllowed("group.money2time.com", "/api/session"));
  assert.ok(!apiAllowed("group.money2time.com", "/api/mcp"));
  for (const host of ["www.money2time.com", "app.money2time.com", "money2time.com"]) {
    assert.ok(!apiAllowed(host, "/api/session"), host);
    assert.ok(!apiAllowed(host, "/api/mcp"), host);
  }
});
