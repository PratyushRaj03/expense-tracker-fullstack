import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:5100/",
  port = Number(process.env.RULES_PORT || 8080);
const browser = await chromium.launch({ channel: "chrome" });
const p = await browser.newPage();
await p.context().grantPermissions(["local-network-access"], { origin: base });
p.setDefaultTimeout(10000);
const issues = [];
const $ = (s) => p.locator(s),
  click = (s) => $(s).click(),
  fill = (n, v) => $('[name="' + n + '"]').fill(v);
const submit = () => click("form:visible button:not([type])");
p.on("pageerror", (e) => issues.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 180));
});
p.on("dialog", (d) => d.accept());
await p.route(base + "**", async (route) => {
  const req = route.request();
  if (req.url().endsWith("firebase-config.js")) {
    const sdk = "https://www.gstatic.com/firebasejs/10.8.0/firebase-";
    const body =
      readFileSync("js/firebase-config.example.js", "utf8")
        .replaceAll("YOUR_PROJECT_ID", "demo-expense-tracker-security")
        .replace("YOUR_FIREBASE_API_KEY", "demo-key") +
      "import {connectAuthEmulator} from '" +
      sdk +
      "auth.js';import {connectFirestoreEmulator} from '" +
      sdk +
      "firestore.js';connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1'," +
      port +
      ");";
    return route.fulfill({ body, contentType: "text/javascript" });
  }
  if (req.resourceType() === "document") {
    const response = await route.fetch(),
      headers = response.headers();
    headers["content-security-policy"] = headers[
      "content-security-policy"
    ].replace(
      "connect-src",
      "connect-src http://127.0.0.1:9099 http://127.0.0.1:" + port,
    );
    return route.fulfill({ response, headers });
  }
  await route.continue();
});
await p.route("https://open.er-api.com/**", (r) =>
  r.fulfill({
    json: {
      base_code: "USD",
      rates: {
        INR: 80,
        USD: 1,
        JPY: 150,
        CAD: 1.4,
        AUD: 1.5,
        EUR: 0.9,
        GBP: 0.8,
      },
      time_last_update_unix: 1770000000,
    },
  }),
);
mkdirSync("../docs/screens", { recursive: true });
async function audit(name, photo = false) {
  console.log(name);
  await p.evaluate(() =>
    Promise.allSettled(document.getAnimations().map((a) => a.finished)),
  );
  await p.evaluate(readFileSync("node_modules/axe-core/axe.min.js", "utf8"));
  const errors = await p.evaluate(async () =>
    (await window.axe.run()).violations.map((v) => [
      v.id,
      v.nodes.map((n) => n.target).slice(0, 3),
    ]),
  );
  if (errors.length) {
    console.log(JSON.stringify(errors));
    issues.push(name);
  }
  for (const width of [360, 768, 1360]) {
    await p.setViewportSize({ width, height: 900 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow " + width,
    );
    if (photo && width !== 768)
      await p.screenshot({
        path: "../docs/screens/" + name + width + ".png",
        fullPage: true,
      });
  }
}
try {
  for (const path of ["index", "404", "login", "forgot-password", "signup"]) {
    await p.goto(base + path + ".html");
    await audit(path, path === "index");
    for (const href of await p
      .locator("a[href]")
      .evaluateAll((nodes) => nodes.map((a) => a.getAttribute("href")))) {
      if (href.startsWith("#")) assert.equal(await $(href).count(), 1);
      else if (!href.startsWith("http")) assert.ok(readFileSync(href).length);
    }
    if (path === "forgot-password") {
      await $("#forgot-password button:enabled").waitFor();
      await fill("email", "reset@example.test");
      await submit();
      await p.getByText(/If the address is registered/).waitFor();
    }
  }
  const email = "qa" + Date.now() + "@example.test",
    password = "Qa!" + crypto.randomUUID() + "5";
  await fill("fullName", "Browser Test");
  await fill("email", email);
  await fill("password", password);
  await fill("confirmation", password);
  await $("[name=terms]").check();
  await submit();
  await $("#add").waitFor({ timeout: 20000 });
  await audit("empty", true);
  await p.keyboard.press("Alt+n");
  await $("dialog[open]").waitFor();
  await p.keyboard.press("Escape");
  assert.ok(
    (await $("#add").evaluate((el) => document.activeElement === el)) ||
      !(await $("dialog").isVisible()),
  );
  await $("#add").focus();
  await p.keyboard.press("Enter");
  await $("input[name=description]").waitFor();
  await p.keyboard.press("Escape");
  assert.equal(await p.evaluate(() => document.activeElement.id), "add");
  await click("#add");
  await audit("entry");
  await fill("description", "=Lunch");
  await fill("value", "800");
  await $("[name=currency]").selectOption("INR");
  const save = async () => {
    await click("#editor button:not([type])");
    await $("dialog").waitFor({ state: "hidden" });
  };
  await save();
  await $("[data-edit]").first().waitFor();
  await click("[data-edit]");
  await fill("description", "=Dinner");
  await save();
  await p.getByText("=Dinner", { exact: true }).waitFor();
  await p.reload();
  await $("[data-edit]").waitFor();
  assert.match(await $("#spent").innerText(), /10\.00/);
  await click("#limit");
  await $("[name=category]").selectOption("Food");
  await fill("value", "12");
  await save();
  await $("#warnings").getByText(/80%/).waitFor();
  await click("#schedule");
  await fill("description", "Train");
  await fill("value", "2");
  await save();
  await click("[data-due]");
  await save();
  await $(".line").nth(1).waitFor();
  await click("[data-due]");
  assert.equal(await $(".line").count(), 2);
  await click("[data-range=month]");
  await click("#preview");
  assert.match(await $("#spent").innerText(), /12\.00/);
  await audit("report");
  assert.match(await $("table").innerText(), /12\.00/);
  const download = p.waitForEvent("download");
  await click("#csv");
  const file = readFileSync(await (await download).path(), "utf8");
  assert.ok(file.includes("'=Dinner") && file.includes("12.00"));
  await p.emulateMedia({ media: "print" });
  assert.ok(await $("table").isVisible());
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const pdf = await pdfjs.getDocument({
    data: new Uint8Array(await p.pdf()),
    useSystemFonts: true,
  }).promise;
  const page = await pdf.getPage(1);
  const text = (await page.getTextContent()).items.map((i) => i.str).join(" ");
  assert.ok(
    text.includes("12.00") && text.includes("Dinner"),
    text.slice(-200),
  );
  await pdf.cleanup();
  await p.emulateMedia({ media: "screen" });
  await p.keyboard.press("Escape");
  await click("[data-template]");
  await fill("description", "Next train");
  await save();
  await $("#templates").getByText("Next train").waitFor();
  await click("[data-stop]");
  await $("[data-stop]").waitFor({ state: "hidden" });
  await $("#search").fill("Train");
  await click("[data-edit]");
  await click("#delete");
  await $(".line").waitFor({ state: "hidden" });
  await click("#notice button");
  await $(".line").waitFor();
  await click("#filters button");
  await click("[data-limit]");
  await fill("value", "10");
  await save();
  await $("#warnings")
    .getByText(/Limit reached/)
    .waitFor();
  await click("[data-remove]");
  await $("#limits")
    .getByText(/No limits/)
    .waitFor();
  await click("#limit");
  await fill("value", "20");
  await save();
  await $("#remaining").getByText(/8\.00/).waitFor();
  await click("[data-range=today]");
  await click("[data-range=week]");
  await click("[data-range=all]");
  await $("#category").selectOption("Bills");
  assert.equal(await $(".line").count(), 0);
  await $("#category").selectOption("");
  await click("#settings");
  await $("[name=theme]").selectOption("dark");
  await $("[name=currency]").selectOption("JPY");
  await save();
  await $("#spent").getByText(/1,800/).waitFor();
  await audit("dark");
  await p.setViewportSize({ width: 360, height: 800 });
  await click("#add");
  await audit("mobile dialog");
  await click("#close");
  await click("#logout");
  await $("#login button:enabled").waitFor();
  await fill("email", email);
  await fill("password", password);
  await submit();
  await $("[data-edit]").first().waitFor();
  assert.equal(await $(".line").count(), 2);
  // Exercise multiple ledger and print pages with a disposable authenticated emulator account.
  await p.evaluate(async () => {
    const api = await import("/js/firebase-config.js");
    if (api.app.options.projectId !== "demo-expense-tracker-security")
      throw Error("Demo project required");
    const uid = api.auth.currentUser.uid;
    const col = api.collection(api.db, "users", uid, "expenses");
    await Promise.all(
      Array.from({ length: 55 }, (_, i) =>
        api.addDoc(col, {
          amount: 1,
          userId: uid,
          description: "Legacy row " + i,
          category: "Bills",
          date: "2024-02-29",
        }),
      ),
    );
  });
  await p.reload();
  await $("#count")
    .getByText(/57 entries/)
    .waitFor();
  assert.equal(await $(".line").count(), 50);
  await click("#more");
  assert.equal(await $(".line").count(), 57);
  await $("#from").fill("2024-02-29");
  await $("#to").fill("2024-02-29");
  assert.match(await $("#count").innerText(), /8,250/);
  await click("#preview");
  await p.emulateMedia({ media: "print" });
  const large = await pdfjs.getDocument({
    data: new Uint8Array(await p.pdf()),
    useSystemFonts: true,
  }).promise;
  console.log("PDF pages", large.numPages);
  assert.ok(large.numPages > 1);
  let printed = "";
  for (let i = 1; i <= large.numPages; i++) {
    const pg = await large.getPage(i);
    printed += (await pg.getTextContent()).items
      .map((item) => item.str)
      .join(" ");
  }
  assert.equal((printed.match(/Legacy row/g) || []).length, 55);
  assert.ok(!printed.includes("Spending analysis"));
  const last = await large.getPage(large.numPages);
  assert.ok(
    (await last.getTextContent()).items.some((i) => i.str.includes("8250")),
  );
  await large.cleanup();
  assert.deepEqual(issues, []);
  console.log("PASS browser");
} catch (err) {
  console.log(p.url(), (await $("body").innerText()).slice(-450));
  throw err;
} finally {
  await browser.close();
}
