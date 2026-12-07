import assert from "node:assert/strict";
import { test } from "node:test";

import { GROUPS_ORIGIN, isGroupsHost, isProductionHost, legacyGroupHostRedirect } from "./platform.ts";

test("group.money2time.com is the groups host", () => {
  assert.equal(GROUPS_ORIGIN, "https://group.money2time.com");
  assert.ok(isProductionHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.money2time.com"));
  assert.ok(isGroupsHost("group.localhost"));
  assert.ok(!isGroupsHost("album.money2time.com"));
  assert.ok(!isGroupsHost("groups.money2time.com"));
  assert.ok(!isGroupsHost("www.money2time.com"));
});

test("the old album host sends every path, with its query, to group.money2time.com", () => {
  assert.equal(legacyGroupHostRedirect("album.money2time.com", "/join/8KQ2MXabcdEFGH_-12"), "https://group.money2time.com/join/8KQ2MXabcdEFGH_-12");
  assert.equal(legacyGroupHostRedirect("album.money2time.com", "/"), "https://group.money2time.com/");
  assert.equal(legacyGroupHostRedirect("album.money2time.com", "/a/abcdef123456?tab=balances&utm_source=x"), "https://group.money2time.com/a/abcdef123456?tab=balances&utm_source=x");
  assert.equal(legacyGroupHostRedirect("album.money2time.com", "/api/albums"), "https://group.money2time.com/api/albums");
  assert.equal(legacyGroupHostRedirect("ALBUM.money2time.com", "/"), "https://group.money2time.com/");
});

test("the old groups host sends every path, with its query, to group.money2time.com", () => {
  assert.equal(legacyGroupHostRedirect("groups.money2time.com", "/join/8KQ2MXabcdEFGH_-12"), "https://group.money2time.com/join/8KQ2MXabcdEFGH_-12");
  assert.equal(legacyGroupHostRedirect("groups.money2time.com", "/a/abcdef123456?tab=balances"), "https://group.money2time.com/a/abcdef123456?tab=balances");
  assert.equal(legacyGroupHostRedirect("Groups.money2time.com", "/"), "https://group.money2time.com/");
  assert.equal(legacyGroupHostRedirect("groups.localhost:3000", "/join/abc?x=1"), "http://group.localhost:3000/join/abc?x=1");
});

test("album.localhost goes to group.localhost on the same port", () => {
  assert.equal(legacyGroupHostRedirect("album.localhost:3000", "/join/abc?x=1"), "http://group.localhost:3000/join/abc?x=1");
  assert.equal(legacyGroupHostRedirect("album.localhost", "/"), "http://group.localhost/");
});

test("no other host is redirected", () => {
  for (const host of ["group.money2time.com", "www.money2time.com", "app.money2time.com", "money2time.com", "group.localhost:3000", "localhost:3000", "notalbum.money2time.com", "mygroups.money2time.com"]) {
    assert.equal(legacyGroupHostRedirect(host, "/join/abc"), undefined, host);
  }
});
