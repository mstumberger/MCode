import assert from "node:assert/strict";
import test from "node:test";

import { selectDefaultBranchRef } from "../affected-unit-test-baseline.mjs";

test("prefers origin/staging as the default affected-test baseline", () => {
  const availableRefs = new Set(["origin/staging", "origin/main"]);

  const selected = selectDefaultBranchRef({
    originHead: "origin/main",
    hasCommit: (ref) => availableRefs.has(ref),
  });

  assert.equal(selected, "origin/staging");
});

test("prefers the declared integration base (fork remote) over origin refs", () => {
  const availableRefs = new Set(["mcode/main", "origin/staging", "origin/main"]);

  const selected = selectDefaultBranchRef({
    integrationBase: "mcode/main",
    originHead: "origin/main",
    hasCommit: (ref) => availableRefs.has(ref),
  });

  assert.equal(selected, "mcode/main");
});
