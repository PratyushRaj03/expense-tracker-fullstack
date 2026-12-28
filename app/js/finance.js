import { sanitizeForCSV } from "./security-utils.js";
export const codes = ["USD", "INR", "JPY", "EUR", "GBP", "CAD", "AUD"];
export const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Entertainment",
  "Healthcare",
  "Education",
  "Other",
];
const pad = (n) => String(n).padStart(2, "0");
export function today(d = new Date()) {
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
}
export function date(s) {
  if (typeof s !== "string" || !/^[1-9]\d{3}-\d\d-\d\d$/.test(s))
    throw Error("Choose a calendar date from 1000 to 9999.");
  const [y, m, d] = s.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > new Date(Date.UTC(y, m, 0)).getUTCDate())
    throw Error("Invalid calendar date.");
  return s;
}
export function monthEnd(s) {
  const [y, m] = date(s).split("-").map(Number);
  return s.slice(0, 8) + new Date(Date.UTC(y, m, 0)).getUTCDate();
}
// Import snapshots without writing back or inferring a lost original currency.
export function readLedger(records) {
  const valid = [],
    invalid = [];
  for (const r of records) {
    try {
      date(r.date);
    } catch {
      invalid.push(r);
      continue;
    }
    valid.push(r);
  }
  valid.sort(
    (a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
  );
  return { valid, invalid };
}
export function shift(s, days) {
  const [y, m, d] = date(s).split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}
export function next(s, frequency, anchor) {
  if (frequency === "weekly") return shift(s, 7);
  if (frequency !== "monthly") throw Error("Unknown schedule");
  const [y, m] = date(s).split("-").map(Number);
  return new Date(
    Date.UTC(
      y,
      m,
      Math.min(anchor, new Date(Date.UTC(y, m + 1, 0)).getUTCDate()),
    ),
  )
    .toISOString()
    .slice(0, 10);
}
export function due(template, end) {
  let s = date(template.date),
    list = [];
  while (s <= date(end) && list.length < 100) {
    list.push(s);
    s = next(s, template.frequency, template.anchor);
  }
  return { list, cursor: s };
}
const scale = (c) => (c === "JPY" ? 1 : 100);
export function minor(s, c) {
  if (
    !codes.includes(c) ||
    !(c === "JPY" ? /^\d+$/ : /^\d+(?:\.\d{1,2})?$/).test(String(s))
  )
    throw Error("Enter whole yen or up to two decimals for other currencies.");
  const n = Math.round(Number(s) * scale(c));
  if (n <= 0 || n > 1e9) throw Error("Amount outside supported range.");
  return n;
}
export function decimal(n, c) {
  return (n / scale(c)).toFixed(c === "JPY" ? 0 : 2);
}
export function money(value, c, quote) {
  const units = minor(value, c),
    rate = quote.rates[c];
  const amount = units / scale(c) / rate;
  if (!Number.isFinite(amount) || amount <= 0 || amount > 1e7)
    throw Error("Check amount and exchange rate availability.");
  return {
    units,
    currency: c,
    rate,
    quotedAt: c === "USD" ? "USD parity" : quote.asOf,
    amount,
  };
}
// Round once per visible line. Decimal ratios prevent binary half-cent ties drifting down.
function ratio(n) {
  const [v, e = 0] = String(n).split("e"),
    k = (v.split(".")[1]?.length || 0) - Number(e);
  return [
    BigInt(v.replace(".", "")) * 10n ** BigInt(Math.max(0, -k)),
    10n ** BigInt(Math.max(0, k)),
  ];
}
export function converted(row, c, rates) {
  const legacy = !("units" in row);
  if (!legacy && row.currency === c) return row.units;
  if (!(rates[c] > 0)) throw Error("Reporting rate unavailable.");
  const [a, b] = ratio(legacy ? row.amount : row.units),
    [p, q] = ratio(legacy ? 1 : row.rate),
    [x, y] = ratio(rates[c]);
  const num = a * q * x * BigInt(scale(c)),
    den = b * p * y * BigInt(legacy ? 1 : scale(row.currency));
  return safe(Number((2n * num + den) / (2n * den)));
}
function safe(n) {
  if (!Number.isSafeInteger(n) || n < 0)
    throw Error("Amount exceeds safe reporting precision.");
  return n;
}
export function summary(
  rows,
  c,
  quote,
  { from = "", to = "", category = "", search = "" } = {},
) {
  const groups = {},
    months = {},
    lines = [];
  let total = 0;
  if (from) date(from);
  if (to) date(to);
  if (from && to && from > to) throw Error("Start date must come first.");
  for (const raw of rows) {
    const r = raw.correction
      ? { ...raw, ...raw.correction, initial: raw }
      : raw;
    const day = date(r.date);
    if (
      day < from ||
      (to && day > to) ||
      (category && r.category !== category) ||
      !r.description.toLowerCase().includes(search.trim().toLowerCase())
    )
      continue;
    const n = converted(r, c, quote.rates),
      m = day.slice(0, 7);
    total = safe(total + n);
    groups[r.category] = (groups[r.category] || 0) + n;
    months[m] = (months[m] || 0) + n;
    lines.push({ ...r, n });
  }
  return { total, groups, months, lines, c, quote };
}
function originalLabel(r) {
  return r.units
    ? decimal(r.units, r.currency) + " " + r.currency
    : "Unknown (legacy USD " + r.amount + ")";
}
export function report({ lines, c, total, quote }) {
  return [
    [
      "Date",
      "Description",
      "Category",
      "Original",
      "Units per USD at entry",
      "Reporting basis",
      c,
    ],
    ...lines.map((r) => [
      r.date,
      r.description,
      r.category,
      originalLabel(r.initial || r) +
        (r.initial ? " / corrected to " + originalLabel(r) : ""),
      (r.initial ? "Correction · " : "") +
        (r.units ? r.rate + " · " + r.quotedAt : "USD only"),
      r.currency === c
        ? "Original"
        : c === "USD"
          ? "USD parity"
          : quote.rates[c] + " · " + quote.asOf,
      decimal(r.n, c),
    ]),
    ["Total", "", "", "", "", "", decimal(total, c)],
  ];
}
export function csv(table) {
  return (
    "\uFEFF" +
    table
      .map((row) =>
        row.map((v) => '"' + sanitizeForCSV(String(v)) + '"').join(","),
      )
      .join("\r\n")
  );
}
export function threshold(n, limit) {
  return n >= limit
    ? "Limit reached"
    : n * 5 >= limit * 4
      ? "80% warning"
      : "Within budget";
}
