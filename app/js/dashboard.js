import * as F from "./finance.js";
import {
  escapeHtml as esc,
  initInactivitySessionTimeout,
} from "./security-utils.js";
const $ = (id) => document.getElementById(id),
  dialog = document.querySelector("dialog");
let api,
  user,
  profile,
  rows = [],
  limits = [],
  templates = [],
  currency = "USD",
  quote = { rates: { USD: 1 } },
  result,
  page = 50,
  day = F.today(),
  timer,
  range = "all",
  busy = false;
const options = (values) =>
  values.map((v) => "<option>" + esc(v) + "</option>").join("");
const ref = (...path) => api.doc(api.db, "users", user.uid, ...path);
const format = (n, c = currency) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: c,
    currencyDisplay: "code",
  }).format(n / (c === "JPY" ? 1 : 100));
const original = (r) =>
  r.units ? format(r.units, r.currency) : "Legacy USD " + r.amount;
const stamp = () => new Date().toISOString();
function notify(message, undo) {
  clearTimeout(timer);
  $("notice").textContent = message;
  if (undo) {
    const b = document.createElement("button");
    b.textContent = "Undo";
    b.onclick = () => act(undo, "Restored");
    $("notice").append(b);
  }
  timer = setTimeout(() => $("notice").replaceChildren(), undo ? 15000 : 6000);
}
let returnTarget;
dialog.addEventListener("close", () => {
  if (returnTarget?.isConnected) returnTarget.focus();
  else if (returnTarget?.dataset.record) {
    const row = Array.from(document.querySelectorAll("[data-record]")).find(
      (b) => b.dataset.record === returnTarget.dataset.record,
    );
    (row || $("search")).focus();
  }
});
function modal(title, html, submit, label = "Save") {
  returnTarget = document.activeElement;
  $("title").textContent = title;
  $("error").textContent = "";
  dialog.className = submit ? "" : "report";
  $("content").innerHTML = submit
    ? '<form id="editor">' + html + "<button>" + label + "</button></form>"
    : html;
  if (submit)
    $("editor").onsubmit = (e) => {
      e.preventDefault();
      act(() => submit(Object.fromEntries(new FormData(e.target))));
    };
  dialog.showModal();
}
$("close").onclick = () => dialog.close();
dialog.oncancel = (e) => {
  if (busy) e.preventDefault();
};
async function act(fn, message = "Saved") {
  if (busy) return notify("Finishing the previous change. Please retry.");
  if (!navigator.onLine) {
    const message =
      "Offline. Reconnect before saving. Your changes are still here.";
    if (dialog.open) $("error").textContent = message;
    else notify(message);
    return;
  }
  busy = true;
  $("workspace").inert = true;
  const controls = [...dialog.querySelectorAll("button")];
  controls.forEach((b) => (b.disabled = true));
  try {
    const undo = await fn();
    await load();
    $("workspace").inert = false;
    dialog.close();
    notify(message, typeof undo === "function" ? undo : null);
  } catch (e) {
    const msg = e.code
      ? "Could not save. Check your connection and permissions."
      : e.message;
    if (dialog.open) $("error").textContent = msg;
    else notify(msg);
  } finally {
    busy = false;
    $("workspace").inert = false;
    controls.forEach((b) => (b.disabled = false));
  }
}
async function rates() {
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", {
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) throw Error();
    const data = await response.json();
    if (
      data.result === "error" ||
      !Number.isFinite(data.time_last_update_unix) ||
      data.base_code !== "USD" ||
      data.rates.USD !== 1 ||
      !F.codes.every((c) => Number.isFinite(data.rates[c]) && data.rates[c] > 0)
    )
      throw Error();
    quote = {
      rates: data.rates,
      asOf: new Date(data.time_last_update_unix * 1000).toISOString(),
    };
    return true;
  } catch {
    return false;
  }
}
async function list(name) {
  const snap = await api.getDocs(
    api.collection(api.db, "users", user.uid, name),
  );
  if (snap.metadata.fromCache)
    throw Error("Offline. Reconnect and retry to get complete balances.");
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}
async function load() {
  try {
    const [ledger, budgets, schedules, p] = await Promise.all([
      list("expenses"),
      list("budgets"),
      list("schedules"),
      api.getDoc(ref()),
    ]);
    if (p.metadata.fromCache) throw Error("Offline. Reconnect and retry.");
    if (!p.exists())
      await api.setDoc(ref(), {
        name: user.displayName || "Account holder",
        email: user.email,
        createdAt: stamp(),
      });
    profile = p.data() || {};
    currency = quote.rates[profile.preferredCurrency]
      ? profile.preferredCurrency
      : "USD";
    const { valid, invalid } = F.readLedger(ledger);
    rows = valid;
    const panel = $("repair");
    panel.hidden = !invalid.length;
    panel.textContent =
      invalid.length +
      " entries with invalid dates are excluded from totals. Correct them before exporting. ";
    for (const record of invalid) {
      const button = document.createElement("button");
      button.textContent =
        "Fix " + record.description + " (" + record.date + ")";
      button.onclick = () => entry(record);
      panel.append(button);
    }
    limits = budgets;
    if (profile.monthlyBudget && !budgets.some((b) => b.id === "Overall"))
      limits.push({
        id: "Overall",
        amount: profile.monthlyBudget,
        legacy: true,
      });
    templates = schedules;
    draw();
    $("loading").hidden = true;
    $("workspace").hidden = false;
  } catch (err) {
    $("workspace").hidden = true;
    $("loading").hidden = false;
    $("loading").textContent =
      "Unable to display a complete ledger. " +
      (err.code ? "Check permissions and connectivity." : err.message) +
      " ";
    const retry = document.createElement("button");
    retry.textContent = "Retry";
    retry.onclick = load;
    $("loading").append(retry);
  }
}
function bars(id, data, interactive) {
  const max = Object.values(data).reduce((max, n) => Math.max(max, n), 1);
  $(id).innerHTML =
    Object.entries(data)
      .map(([k, n]) => {
        const tag = interactive ? "button" : "div";
        return (
          "<" +
          tag +
          ' class="bar"><span class="row">' +
          esc(k) +
          "<strong>" +
          format(n) +
          '</strong></span><meter aria-label="' +
          esc(k) +
          ' relative spending" max="' +
          max +
          '" value="' +
          n +
          '"></meter></' +
          tag +
          ">"
        );
      })
      .join("") || "<p>No spending in this period.</p>";
  if (interactive)
    $(id)
      .querySelectorAll("button")
      .forEach(
        (b, i) =>
          (b.onclick = () => {
            $("category").value = Object.keys(data)[i];
            if (id === "breakdown") {
              $("search").value = "";
              period("month");
            } else filter();
            $("ledger").scrollIntoView();
            $("category").focus();
          }),
      );
}
function draw() {
  day = F.today();
  const month = day.slice(0, 7),
    s = F.summary(rows, currency, quote, {
      from: month + "-01",
      to: F.monthEnd(day),
    });
  $("period").textContent =
    new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(
      new Date(),
    ) +
    " / " +
    currency;
  $("spent").textContent = format(s.total);
  $("basis").textContent =
    (quote.asOf
      ? "Reporting rates per USD · " +
        currency +
        " " +
        quote.rates[currency] +
        " · " +
        quote.asOf
      : "Rates unavailable · USD reporting only") +
    " · Same-currency entries retain their original value. Powered by ";
  const link = document.createElement("a");
  link.href = "https://www.exchangerate-api.com";
  link.textContent = "ExchangeRate-API";
  $("basis").append(link);
  $("start").hidden = !!rows.length || !$("repair").hidden;
  bars("breakdown", s.groups, true);
  $("remaining").textContent = "No overall limit set.";
  const warnings = [];
  $("limits").innerHTML =
    limits
      .map((b, i) => {
        const n = b.id === "Overall" ? s.total : s.groups[b.id] || 0,
          cap = F.converted(b, currency, quote.rates);
        if (b.id === "Overall")
          $("remaining").textContent =
            format(Math.abs(cap - n)) +
            (n > cap ? " over budget" : " remaining");
        const state = cap ? F.threshold(n, cap) : "Below reporting precision";
        if (state !== "Within budget") warnings.push(b.id + " · " + state);
        return (
          '<div class="row"><div><strong>' +
          esc(b.id) +
          "</strong> · " +
          format(n) +
          " of " +
          format(cap) +
          " · " +
          state +
          "<br>" +
          esc(original(b)) +
          '</div><div class="actions"><button class="plain" data-limit="' +
          i +
          '">Edit</button><button class="plain" data-remove="' +
          i +
          '">Remove</button></div></div>'
        );
      })
      .join("") || "<p>No limits set yet.</p>";
  $("warnings").textContent = warnings.join(" / ");
  $("templates").innerHTML =
    templates
      .map(
        (t, i) =>
          '<div class="row"><div><strong>' +
          esc(t.description) +
          "</strong> · " +
          original(t) +
          " · " +
          esc(t.frequency) +
          "<br>Next " +
          F.date(t.date) +
          '</div><div class="actions"><button data-due="' +
          i +
          '">Review</button><button class="plain" data-template="' +
          i +
          '">Edit</button><button class="plain" data-stop="' +
          i +
          '">Stop</button></div></div>',
      )
      .join("") || "<p>No recurring expenses yet.</p>";
  period(range);
}
function period(key) {
  range = key;
  if (key !== "custom") {
    $("from").value =
      { today: day, week: F.shift(day, -6), month: day.slice(0, 8) + "01" }[
        key
      ] || "";
    $("to").value =
      key === "month" ? F.monthEnd(day) : key === "all" ? "" : day;
  }
  document
    .querySelectorAll("[data-range]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.range === key));
  filter();
}

function filters() {
  return Object.fromEntries(
    ["category", "from", "to", "search"].map((id) => [id, $(id).value]),
  );
}
function filter() {
  page = 50;
  try {
    result = F.summary(rows, currency, quote, filters());
    $("count").textContent =
      result.lines.length +
      " entries · " +
      Object.keys(result.groups).length +
      " categories · " +
      format(result.total);
  } catch (e) {
    result = null;
    $("count").textContent = e.message;
  }
  $("preview").disabled = !result?.lines.length || !$("repair").hidden;
  bars("groups", result?.groups || {}, true);
  bars("months", result?.months || {}, false);
  render();
}
function render() {
  const lines = result?.lines || [];
  $("entries").innerHTML =
    lines
      .slice(0, page)
      .map(
        (r, i) =>
          '<div class="line"><time>' +
          r.date +
          "</time><div><strong>" +
          esc(r.description) +
          "</strong><span>" +
          esc(r.category) +
          "</span></div><div><strong>" +
          format(r.n) +
          "</strong><span>" +
          (r.correction ? "Corrected · " : "") +
          esc(original(r)) +
          '</span></div><button class="plain" data-edit="' +
          i +
          '" data-record="' +
          esc(r.id) +
          '" aria-label="Edit ' +
          esc(r.description) +
          '">Edit</button></div>',
      )
      .join("") || "<p>No matching entries.</p>";
  $("more").hidden = page >= lines.length;
}
$("category").innerHTML =
  '<option value="">All categories</option>' + options(F.categories);
$("filters").oninput = (e) =>
  ["from", "to"].includes(e.target.id) ? period("custom") : filter();
$("filters").onsubmit = (e) => e.preventDefault();
$("filters").onreset = () => setTimeout(() => period("all"));
$("more").onclick = () => {
  page += 50;
  render();
  $("entries").querySelectorAll("button")[page - 50]?.focus();
};

function amountFields(r) {
  return (
    '<div class="pair"><label>Amount<input name="value" inputmode="decimal" required value="' +
    (r.units ? F.decimal(r.units, r.currency) : r.amount || "") +
    '"></label><label>Currency<select name="currency">' +
    options(F.codes) +
    "</select></label></div>"
  );
}
function entry(r = {}, repeat = false) {
  const kind = repeat ? "schedules" : "expenses",
    c = r.currency || (r.amount ? "USD" : currency);
  const schedule =
    '<label>Frequency<select name="frequency"><option>monthly</option><option>weekly</option></select></label>';
  modal(
    (r.id ? "Edit " : "New ") + (repeat ? "schedule" : "expense"),
    '<label>Description<input autofocus required name="description" maxlength="500" value="' +
      esc(r.description) +
      '"></label>' +
      amountFields(r) +
      '<label>Category<select name="category">' +
      options(F.categories) +
      "</select></label><label>" +
      (repeat ? "Next date" : "Date") +
      '<input type="date" required name="date" value="' +
      esc(r.date || day) +
      '"></label>' +
      (repeat ? schedule : "") +
      (r.id
        ? "<p>" +
          (repeat
            ? "Changes apply to future postings."
            : "Initial amount · " +
              esc(original(r.initial || r)) +
              ". Changing the amount or currency records a correction.") +
          "</p>"
        : "") +
      (r.id && !repeat && rows.some((row) => row.id === r.id)
        ? '<button type="button" class="plain" id="delete">Delete expense</button>'
        : ""),
    async (v) => {
      const description = v.description.trim();
      if (!description) throw Error("Enter a description.");
      const data = {
        description,
        category: v.category,
        date: F.date(v.date),
        userId: user.uid,
      };
      const changed =
        !r.id ||
        c !== v.currency ||
        Number(v.value) !== Number(r.units ? F.decimal(r.units, c) : r.amount);
      const basis = changed ? F.money(v.value, v.currency, quote) : null;
      if (repeat) {
        const anchor =
          r.date === v.date && r.frequency === v.frequency
            ? r.anchor
            : Number(v.date.slice(-2));
        Object.assign(data, basis, { anchor, frequency: v.frequency });
      } else if (r.id) {
        if (changed) data.correction = basis;
        data.updatedAt = stamp();
      } else Object.assign(data, basis, { createdAt: stamp() });
      if (r.id) await api.updateDoc(ref(kind, r.id), data);
      else
        await api.addDoc(api.collection(api.db, "users", user.uid, kind), data);
    },
  );
  const fields = $("editor").elements;
  fields.currency.value = c;
  fields.category.value = r.category || "Food";
  if (repeat) fields.frequency.value = r.frequency || "monthly";
  if ($("delete"))
    $("delete").onclick = () =>
      remove(kind, rows.find((x) => x.id === r.id) || r);
}
function remove(kind, { id, ...data }) {
  if (
    !confirm(
      kind === "schedules" ? "Stop future postings?" : "Remove this item?",
    )
  )
    return;
  act(async () => {
    const key = ref(kind, id);
    await api.deleteDoc(key);
    return () =>
      api.runTransaction(api.db, async (tx) => {
        if ((await tx.get(key)).exists())
          throw Error("Already restored or replaced.");
        tx.set(key, data);
      });
  }, "Removed");
}
function budget(b = {}) {
  modal(
    "Monthly limit",
    '<label>Applies to<select name="category">' +
      options(b.id ? [b.id] : ["Overall", ...F.categories]) +
      "</select></label>" +
      amountFields(b) +
      "<p>Saving replaces the selected limit.</p>",
    async (v) => {
      const value = F.money(v.value, v.currency, quote);
      await api.runTransaction(api.db, async (tx) => {
        tx.set(ref("budgets", v.category), value);
        if (v.category === "Overall")
          tx.update(ref(), { monthlyBudget: value.amount });
      });
    },
  );
  $("editor").elements.currency.value =
    b.currency || (b.amount ? "USD" : currency);
}
function removeBudget(b) {
  if (!confirm("Remove the " + b.id + " monthly limit?")) return;
  act(
    () =>
      api.runTransaction(api.db, async (tx) => {
        tx.delete(ref("budgets", b.id));
        if (b.id === "Overall") tx.update(ref(), { monthlyBudget: 0 });
      }),
    "Limit removed",
  );
}
function review(t) {
  const { list, cursor } = F.due(t, day);
  if (!list.length) return notify("Next due " + t.date);
  modal(
    "Post due expenses",
    "<p>" +
      esc(t.description) +
      " · " +
      original(t) +
      " each · " +
      list.length +
      " due in this batch · " +
      format(t.units * list.length, t.currency) +
      " before duplicate checks</p><p>" +
      list.join(" · ") +
      "</p><p>Next date " +
      cursor +
      "</p>",
    () =>
      api.runTransaction(api.db, async (tx) => {
        const key = ref("schedules", t.id),
          fresh = (await tx.get(key)).data();
        if (!fresh || Object.keys(fresh).some((k) => t[k] !== fresh[k]))
          throw Error("Schedule changed. Refresh and review again.");
        const keys = list.map((d) =>
          ref("expenses", "repeat_" + t.id + "_" + d),
        );
        const existing = await Promise.all(keys.map((k) => tx.get(k)));
        const { anchor, frequency, ...base } = fresh;
        keys.forEach((k, i) => {
          if (!existing[i].exists())
            tx.set(k, { ...base, date: list[i], createdAt: stamp() });
        });
        tx.update(key, { date: cursor });
      }),
    "Post missing entries",
  );
}
$("add").onclick = () => entry();
$("schedule").onclick = () => entry({}, true);
$("limit").onclick = () => budget();
$("main").onclick = (e) => {
  const d = e.target.closest("button")?.dataset;
  if (!d) return;
  if (d.range) period(d.range);
  if (d.edit) {
    e.target.closest("button").focus();
    entry(result.lines[d.edit]);
  }
  if (d.limit) budget(limits[d.limit]);
  if (d.remove) removeBudget(limits[d.remove]);
  if (d.template) entry(templates[d.template], true);
  if (d.stop) remove("schedules", templates[d.stop]);
  if (d.due) review(templates[d.due]);
};
$("preview").onclick = () => {
  const table = F.report(result),
    { from, to, category, search } = filters();
  const scope = [
    (from || "Beginning") + " – " + (to || "Present and future"),
    category || "All categories",
    search,
  ]
    .filter(Boolean)
    .join(" · ");
  modal(
    "Expense report",
    "<p>" +
      esc(scope) +
      '</p><div class="scroll" tabindex="0" role="region" aria-label="Report details"><table>' +
      table
        .map((r, i) => {
          const cell = i ? "td" : "th";
          return (
            "<tr>" +
            r
              .map((v) => "<" + cell + ">" + esc(v) + "</" + cell + ">")
              .join("") +
            "</tr>"
          );
        })
        .join("") +
      '</table></div><div class="actions"><button id="csv">Download CSV</button><button id="pdf">Print / Save PDF</button></div>',
  );
  $("csv").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([F.csv(table)], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "ledger-" + (from || "start") + "-" + (to || "all") + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  };
  $("pdf").onclick = () => window.print();
};
// Print in normal document flow. Browser top-layer dialogs can clip long tables.
window.addEventListener("beforeprint", () => {
  if (!dialog.open || !dialog.classList.contains("report")) return;
  $("printout")?.remove();
  const printout = document.createElement("section");
  printout.id = "printout";
  printout.append(
    $("title").cloneNode(true),
    $("content").querySelector("p").cloneNode(true),
    $("content").querySelector("table").cloneNode(true),
  );
  printout.firstChild.removeAttribute("id");
  document.body.append(printout);
});
window.addEventListener("afterprint", () => $("printout")?.remove());
function theme(value) {
  const dark =
    value === "dark" ||
    (value === "system" &&
      matchMedia("(prefers-color-scheme:dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.toggle("light", !dark);
  $("themeToggle")?.setAttribute("aria-pressed", String(dark));
}
theme(localStorage.getItem("appearance") || "system");
$("themeToggle").onclick = () => {
  const dark = !document.documentElement.classList.contains("dark");
  localStorage.setItem("appearance", dark ? "dark" : "light");
  theme(dark ? "dark" : "light");
};
function setSidebar(open) {
  document.body.classList.toggle("sidebar-open", open);
  $("navToggle").setAttribute("aria-expanded", String(open));
}
$("navToggle").onclick = () => {
  if (matchMedia("(max-width:60rem)").matches) {
    setSidebar(!document.body.classList.contains("sidebar-open"));
    return;
  }
  const collapsed = document.body.classList.toggle("sidebar-collapsed");
  localStorage.setItem("sidebarCollapsed", String(collapsed));
  $("navToggle").setAttribute("aria-expanded", String(!collapsed));
};
$("sidebarBackdrop").onclick = () => setSidebar(false);
$("sidebarToggle").onclick = () => {
  if (matchMedia("(max-width:60rem)").matches) {
    setSidebar(false);
    return;
  }
  const collapsed = document.body.classList.toggle("sidebar-collapsed");
  localStorage.setItem("sidebarCollapsed", String(collapsed));
  $("sidebarToggle").setAttribute("aria-expanded", String(!collapsed));
};
if (localStorage.getItem("sidebarCollapsed") === "true")
  document.body.classList.add("sidebar-collapsed");
$("settings").onclick = () => {
  if (!profile) return notify("Wait for the ledger to load.");
  modal(
    "Settings",
    '<label>Reporting currency<select name="currency">' +
      options(F.codes) +
      '</select></label><label>Appearance<select name="theme">' +
      options(["system", "light", "dark"]) +
      '</select></label><label><input type="checkbox" name="refresh"> Refresh exchange rates</label>',
    async (v) => {
      if (v.refresh && !(await rates()))
        throw Error(
          "Rate refresh failed. Your previous rates and settings are unchanged.",
        );
      if (!quote.rates[v.currency])
        throw Error("Rate unavailable. Try refreshing.");
      await api.updateDoc(ref(), { preferredCurrency: v.currency });
      localStorage.setItem("appearance", v.theme);
      theme(v.theme);
    },
  );
  $("editor").elements.currency.value = currency;
  $("editor").elements.theme.value =
    localStorage.getItem("appearance") || "system";
};
document.addEventListener("keydown", (e) => {
  if (
    e.altKey &&
    e.key.toLowerCase() === "n" &&
    !dialog.open &&
    !$("workspace").hidden
  ) {
    e.preventDefault();
    $("add").focus();
    entry();
  }
});
window.addEventListener("online", () => {
  if (user && !busy && $("workspace").hidden) load();
});
let timeout = false;
async function logout(idle = false) {
  timeout = idle;
  try {
    await api.signOut(api.auth);
  } catch {
    notify("Sign out failed. Please retry.");
  }
}
$("logout").onclick = () => logout();
try {
  api = await import("./firebase-config.js");
  api.onAuthStateChanged(api.auth, async (u) => {
    if (!u || (user && user.uid !== u.uid)) {
      location.replace("login.html" + (timeout ? "?timeout=1" : ""));
      return;
    }
    user = u;
    initInactivitySessionTimeout(20, () => logout(true));
    await rates();
    await load();
    setInterval(() => {
      if (day !== F.today() && !$("workspace").hidden) draw();
    }, 30000);
  });
} catch {
  $("loading").textContent = "Cannot connect. Check Firebase setup and reload.";
}
