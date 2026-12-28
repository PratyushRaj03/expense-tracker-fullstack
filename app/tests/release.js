import { chromium, firefox, webkit } from "playwright-core";
import { base, configureDemo } from "./demo.js";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

async function exercise(engine) {
  const name = engine.name(),
    chrome = engine === chromium;
  const browser = await engine.launch(chrome ? { channel: "chrome" } : {});
  const ctx = await browser.newContext({
    reducedMotion: "reduce",
    timezoneId: chrome ? "America/Los_Angeles" : "Asia/Kolkata",
    viewport: { width: 640, height: 650 },
  });
  ctx.setDefaultTimeout(15000);
  if (chrome)
    await ctx.grantPermissions(["local-network-access"], { origin: base });
  // Windows WebKit intermittently drops streaming responses from the loopback Java emulator.
  await configureDemo(ctx, undefined, engine === webkit);
  const errors = [];
  ctx.on("page", (page) => page.on("pageerror", (e) => errors.push(e.message)));
  const p = await ctx.newPage();

  const $ = (s) => p.locator(s),
    click = (s) => $(s).click(),
    field = (k) => $('[name="' + k + '"]');
  const submit = "#editor button:not([type])";
  const save = async () => {
    await click(submit);
    await $("dialog").waitFor({ state: "hidden" });
  };
  const feed = "https://open.er-api.com/**";
  try {
    await p.goto(base);
    assert.match(await $("h1").innerText(), /money/i);
    await p.evaluate(() =>
      Promise.allSettled(document.getAnimations().map((a) => a.finished)),
    );
    assert.equal(await p.evaluate(() => document.getAnimations().length), 0);
    await p.goto(base + "dashboard.html");
    await p.waitForURL("**/login.html");
    await p.goto(base + "signup.html");
    await $("#signup button:enabled").waitFor();
    const email = "release-" + crypto.randomUUID() + "@example.test";
    const password = "S!5" + crypto.randomUUID();
    for (const [k, v] of Object.entries({
      fullName: "Release Check",
      email,
      password,
      confirmation: password,
    }))
      await field(k).fill(v);
    await field("terms").check();
    const rateResponse = p.waitForResponse(
      (r) => r.url().endsWith("/v6/latest/USD") && r.status() === 200,
    );
    await click("#signup button");
    const live = await (await rateResponse).json();
    await $("#add").waitFor();
    assert.equal(live.result, "success");
    assert.ok(live.rates.INR > 0 && live.rates.JPY > 0);
    assert.ok(
      (await $("#basis").innerText()).includes(
        new Date(live.time_last_update_unix * 1000).toISOString(),
      ),
    );
    console.log(name, "live feed and authentication passed");
    for (const [currency, value] of [
      ["INR", "123.45"],
      ["JPY", "321"],
    ]) {
      await click("#add");
      await field("description").fill(currency);
      await field("currency").selectOption(currency);
      await field("value").fill(value);
      await field("date").fill("2024-02-29");
      await save();
    }
    const getRows = () =>
      p.evaluate(async () => {
        const api = await import("/js/firebase-config.js");
        if (api.app.options.projectId !== "demo-expense-tracker-security")
          throw Error("Expected demo project");
        return (
          await api.getDocs(
            api.collection(
              api.db,
              "users",
              api.auth.currentUser.uid,
              "expenses",
            ),
          )
        ).docs.map((d) => d.data());
      });
    const before = (await getRows()).find((r) => r.currency === "INR");
    assert.equal(before.units, 12345);
    assert.equal(before.rate, live.rates.INR);
    await p.getByRole("button", { name: "Edit INR" }).click();
    await field("description").fill("Updated");
    await save();
    await p.waitForFunction(() =>
      document.activeElement.hasAttribute("data-edit"),
    );
    assert.equal(
      await p.evaluate(() => document.activeElement.getAttribute("aria-label")),
      "Edit Updated",
    );
    if (await $("#navToggle").isVisible())
      await p.evaluate(() =>
        document.body.classList.remove("sidebar-open"),
      );
    await p.evaluate(() => document.getElementById("settings").click());
    await field("currency").selectOption("JPY");
    await field("refresh").check();
    await save();
    if (await $("#navToggle").isVisible())
      await p.evaluate(() => {
        document.body.classList.add("sidebar-open");
        document.getElementById("navToggle").setAttribute("aria-expanded", "true");
      });
    const after = (await getRows()).find((r) => r.currency === "INR");
    for (const key of [
      "units",
      "currency",
      "rate",
      "amount",
      "quotedAt",
      "date",
    ])
      assert.equal(after[key], before[key]);
    assert.equal(after.correction, undefined);
    await $("#from").fill("2024-02-29");
    await $("#to").fill("2024-02-29");
    assert.equal(await $(".line").count(), 2);
    await p.evaluate(() => document.querySelector("dialog").close());
    await p.evaluate(() => document.getElementById("preview").click());
    assert.ok((await $("table").innerText()).includes("123.45 INR"));
    await p.keyboard.press("Escape");
    await ctx.route(feed, (r) => r.abort());
    if (await $("#navToggle").isVisible())
      await p.evaluate(() => {
        document.body.classList.add("sidebar-open");
        document.getElementById("navToggle").setAttribute("aria-expanded", "true");
      });
    await p.evaluate(() => document.getElementById("settings").click());
    await field("refresh").check();
    await click(submit);
    await $("#error")
      .getByText(/refresh failed/i)
      .waitFor();
    await click("#close");
    await p.reload();
    await $("#basis")
      .getByText(/USD reporting only/)
      .waitFor();
    assert.equal(await $(".line").count(), 2);
    await ctx.unroute(feed);
    await click("#add");
    await field("description").fill("Offline");
    await field("value").fill("7");
    await ctx.setOffline(true);
    await p.waitForFunction(() => !navigator.onLine);
    await click(submit);
    await $("#error")
      .getByText(/Offline/)
      .waitFor();
    await ctx.setOffline(false);
    await p.waitForFunction(() => navigator.onLine);
    await save();
    assert.equal((await getRows()).length, 3);
    await p.evaluate(() => {
      document.body.style.zoom = "200%";
    });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      "200% zoom overflow",
    );
    await p.evaluate(() => {
      document.body.style.zoom = "100%";
    });
    await p.evaluate(readFileSync("node_modules/axe-core/axe.min.js", "utf8"));
    const violations = await p.evaluate(async () =>
      (await window.axe.run()).violations.map((v) => [v.id, v.nodes[0].target]),
    );
    assert.deepEqual(violations, []);
    console.log(
      name,
      "mixed money, focus, feed failure, offline recovery, zoom, axe passed",
    );
    if (chrome) {
      await click("#schedule");
      await field("description").fill("Concurrent");
      await field("value").fill("5");
      await save();
      const other = await ctx.newPage();
      await other.goto(base + "dashboard.html");
      for (const tab of [p, other]) await tab.locator("[data-due]").click();
      await Promise.all([p, other].map((tab) => tab.locator(submit).click()));
      await Promise.all(
        [p, other].map((tab) =>
          tab.waitForFunction(
            () =>
              !document.querySelector("dialog").open ||
              document.querySelector("#error").textContent.length,
          ),
        ),
      );
      assert.equal(
        (await getRows()).filter((r) => r.description === "Concurrent").length,
        1,
      );
      const outcomes = await Promise.all(
        [p, other].map((tab) => tab.locator("#error").textContent()),
      );
      assert.equal(
        outcomes.filter((s) => s.includes("Schedule changed")).length,
        1,
      );
      console.log(name, "concurrent posting passed");
      await other.close();
      await p.evaluate(async () => {
        const api = await import("/js/firebase-config.js");
        if (api.app.options.projectId !== "demo-expense-tracker-security")
          throw Error("Expected demo project");
        const { writeBatch } =
          await import("https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js");
        const userId = api.auth.currentUser.uid;
        for (let batch = 0; batch < 10; batch++) {
          const tx = writeBatch(api.db);
          for (let i = 0; i < 250; i++)
            tx.set(
              api.doc(
                api.db,
                "users",
                userId,
                "expenses",
                "scale-" + batch + "-" + i,
              ),
              {
                userId,
                date: "2023-03-01",
                amount: 1,
                description: "Volume check",
                category: "Bills",
              },
            );
          await tx.commit();
        }
      });
      const start = Date.now();
      await p.reload();
      await $("#count")
        .getByText(/2504 entries/)
        .waitFor({ timeout: 45000 });
      console.log("2504 entries loaded in ms", Date.now() - start);
      await $("#from").fill("2023-03-01");
      await $("#to").fill("2023-03-01");
      assert.match(await $("#count").innerText(), /2500 entries/);
      assert.equal(await $(".line").count(), 50);
      const snapshot = await $("#ledger").ariaSnapshot();
      assert.ok(
        snapshot.includes("Edit Volume check") &&
          snapshot.includes("Preview report"),
      );
      console.log("large ledger and accessibility tree passed");
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.error(
      name,
      p.url(),
      (
        await p
          .locator("body")
          .innerText()
          .catch(() => "")
      ).slice(-240),
    );
    throw e;
  } finally {
    await browser.close();
  }
}
const targets = [chromium, firefox, webkit].filter(
  (e) => !process.argv[2] || process.argv.includes(e.name()),
);
assert.ok(targets.length);
for (const engine of targets)
  try {
    await exercise(engine);
  } catch (err) {
    console.error(
      err.message.slice(0, 450),
      err.stack.split("\n").find((x) => x.includes("release.js")),
    );
    process.exitCode = 1;
  }
