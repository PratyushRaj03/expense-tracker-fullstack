import test from "node:test";
import assert from "node:assert/strict";
import {
  codes,
  date,
  today,
  shift,
  minor,
  money,
  converted,
  summary,
  due,
  report,
  csv,
  threshold,
} from "../js/finance.js";
const quote = {
  rates: { USD: 1, JPY: 150, INR: 80, GBP: 0.75, EUR: 0.9, AUD: 1.5, CAD: 1.4 },
  asOf: "2026-01-01",
};
test("civil dates and changes of zone", () => {
  for (const d of [
    "1900-02-29",
    "2025-02-29",
    "2024-04-31",
    "2024-1-02",
    "2024-13-01",
  ])
    assert.throws(() => date(d));
  assert.equal(shift("2000-03-01", -1), "2000-02-29");
  assert.equal(shift("2025-01-01", -1), "2024-12-31");
  for (const [zone, instant] of [
    ["America/Los_Angeles", "2025-01-01T08:00Z"],
    ["Asia/Kolkata", "2024-12-31T18:30Z"],
  ]) {
    process.env.TZ = zone;
    assert.equal(today(new Date(instant)), "2025-01-01");
    assert.equal(today(new Date(Date.parse(instant) - 1)), "2024-12-31");
  }
});
test("precision, revaluation and legacy", () => {
  for (const c of codes) {
    const r = money(c === "JPY" ? "1" : "0.01", c, quote);
    assert.equal(converted(r, c, { [c]: 2 }), 1);
    assert.throws(() => minor(c === "JPY" ? "1.5" : "1.001", c));
  }
  assert.equal(converted(money("0.40", "INR", quote), "USD", quote.rates), 1);
  assert.equal(converted({ amount: 1.005 }, "USD", quote.rates), 101);
});
test("mixed ledger, reporting and mutation lifecycle", () => {
  const r = {
    date: "2024-10-01",
    category: "Food",
    description: "=A1",
    ...money("0.01", "INR", quote),
  };
  const s = (rows) => summary(rows, "INR", quote, { from: r.date, to: r.date });
  assert.equal(s([]).total, 0);
  assert.equal(s(Array(10000).fill(r)).total, 10000);
  const result = s([
    r,
    { ...r, description: "tea" },
    { date: r.date, category: "Food", description: "legacy", amount: 1 },
    { ...r, date: "2024-10-02" },
  ]);
  assert.equal(result.total, 8002);
  assert.equal(result.months["2024-10"], result.groups.Food);
  assert.equal(report(result).at(-1).at(-1), "80.02");
  assert.ok(csv(report(result)).includes("'=A1"));
  assert.deepEqual(
    [79, 80, 100].map((n) => threshold(n, 100)),
    ["Within budget", "80% warning", "Limit reached"],
  );
});
test("month end anchor, retries and weekly schedules", () => {
  const t = { date: "2024-01-31", frequency: "monthly", anchor: 31 };
  const end = "2024-03-31",
    batch = due(t, end);
  assert.deepEqual(batch.list, ["2024-01-31", "2024-02-29", "2024-03-31"]);
  assert.deepEqual(due({ ...t, date: batch.cursor }, end).list, []);
  assert.equal(due({ ...t, frequency: "weekly" }, "2024-02-07").list.length, 2);
});
