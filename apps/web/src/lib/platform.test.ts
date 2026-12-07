import assert from "node:assert/strict";
import { test } from "node:test";

import { GROUPS_HOST_PATTERN, GROUPS_ORIGIN, isGroupsHost, isProductionHost } from "./platform.ts";

test("group.money2time.com is the groups host", () => {
  assert.equal(GROUPS_ORIGIN, "https://group.money2time.com");
  assert.ok(isProductionHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.localhost"));
  assert.ok(!isGroupsHost("album.money2time.com"));
  assert.ok(!isGroupsHost("groups.money2time.com"));
  assert.ok(!isGroupsHost("www.money2time.com"));
});

test("the groups host's security headers match the groups host only", () => {
  const matches = (host: string) => new RegExp(`^(?:${GROUPS_HOST_PATTERN})$`).test(host);
  assert.ok(matches(new URL(GROUPS_ORIGIN).hostname));
  assert.ok(matches("group.localhost"));
  for (const host of ["groups.money2time.com", "www.money2time.com", "app.money2time.com", "money2time.com"]) {
    assert.ok(!matches(host), host);
  }
});
