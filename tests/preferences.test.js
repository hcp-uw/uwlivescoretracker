const test = require("node:test");
const assert = require("node:assert/strict");
const { normalizeSportIds } = require("../server/sports");

test("normalizeSportIds accepts scored sports and dedupes", () => {
  assert.deepEqual(normalizeSportIds(["football", "baseball", "football"]), {
    sportIds: ["football", "baseball"],
  });
});

test("normalizeSportIds rejects empty or unknown ids", () => {
  assert.equal(normalizeSportIds([]).error, "Pick at least one sport.");
  assert.match(normalizeSportIds(["volleyball"]).error, /Unknown sport/);
  assert.match(normalizeSportIds("football").error, /array/);
});