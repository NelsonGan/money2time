import assert from "node:assert/strict";
import { test } from "node:test";

import { GROUPS_ORIGIN, isGroupsHost, isProductionHost, legacyAlbumHostRedirect } from "./platform.ts";

test("groups.money2time.com is the groups host", () => {
  assert.equal(GROUPS_ORIGIN, "https://groups.money2time.com");
  assert.ok(isProductionHost("groups.money2time.com"));
  assert.ok(isGroupsHost("groups.money2time.com"));
  assert.ok(isGroupsHost("groups.localhost"));
  assert.ok(!isGroupsHost("album.money2time.com"));
  assert.ok(!isGroupsHost("www.money2time.com"));
});

test("the old album host sends every path, with its query, to groups.money2time.com", () => {
  assert.equal(legacyAlbumHostRedirect("album.money2time.com", "/join/8KQ2MXabcdEFGH_-12"), "https://groups.money2time.com/join/8KQ2MXabcdEFGH_-12");
  assert.equal(legacyAlbumHostRedirect("album.money2time.com", "/"), "https://groups.money2time.com/");
  assert.equal(legacyAlbumHostRedirect("album.money2time.com", "/a/abcdef123456?tab=balances&utm_source=x"), "https://groups.money2time.com/a/abcdef123456?tab=balances&utm_source=x");
  assert.equal(legacyAlbumHostRedirect("album.money2time.com", "/api/albums"), "https://groups.money2time.com/api/albums");
  assert.equal(legacyAlbumHostRedirect("ALBUM.money2time.com", "/"), "https://groups.money2time.com/");
});

test("album.localhost goes to groups.localhost on the same port", () => {
  assert.equal(legacyAlbumHostRedirect("album.localhost:3000", "/join/abc?x=1"), "http://groups.localhost:3000/join/abc?x=1");
  assert.equal(legacyAlbumHostRedirect("album.localhost", "/"), "http://groups.localhost/");
});

test("no other host is redirected", () => {
  for (const host of ["groups.money2time.com", "www.money2time.com", "app.money2time.com", "money2time.com", "groups.localhost:3000", "localhost:3000", "notalbum.money2time.com"]) {
    assert.equal(legacyAlbumHostRedirect(host, "/join/abc"), undefined, host);
  }
});
