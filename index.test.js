const test = require("node:test"),
  assert = require("node:assert/strict");
const m = require("./index"),
  { run } = m,
  x = require("./example.json");

test("independent example produces records", () => {
  const r = run(x);
  assert.ok(r.records.length > 0);
  assert.ok(Object.keys(r.summary).length);
});
test("deterministic without mutating input", () => {
  const copy = structuredClone(x);
  assert.deepEqual(run(x), run(x));
  assert.deepEqual(x, copy);
});
test("rejects missing input", () => {
  assert.throws(() => run(null));
  assert.throws(() => run({}));
});
test("sector filter joins current statements", () => {
  assert.equal(run({ ...x, sector: "Technology" }).summary.matches, 1);
  assert.equal(run({ ...x, minRevenue: 1e9 }).summary.matches, 0);
});
test("edge cases", async () => {
  assert.equal(run({ ...x, quotes: [] }).records.length, 0);
  assert.throws(() => run({ ...x, minRevenue: -1 }));
});
