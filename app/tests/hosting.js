import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { base } from "./demo.js";
const files = readdirSync("dist", {
  recursive: true,
  withFileTypes: true,
}).filter((f) => f.isFile());
assert.equal(files.length, 19);
for (const f of files) {
  const path = (f.parentPath + "/" + f.name).replaceAll("\\", "/").slice(5);
  const res = await fetch(base + (path === "index.html" ? "" : path));
  assert.equal(res.status, path === "404.html" ? 404 : 200, path);
  assert.deepEqual(
    Buffer.from(await res.arrayBuffer()),
    readFileSync(path),
    path,
  );
  if (/\.{1}(js|css)$/.test(path)) {
    const policy = res.headers.get("content-security-policy");
    if (policy) {
      assert.ok(policy.includes("script-src 'self' https://www.gstatic.com"));
      assert.doesNotMatch(policy, /script-src[^;]*unsafe-inline/);
    }
  }
}
for (const path of [
  ".firebaserc",
  "tests/browser.js",
  "firestore.rules",
  "package.json",
  "firebase.json",
  "firestore-debug.log",
  "node_modules/firebase/package.json",
  "build.js",
  "js/firebase-config.example.js",
]) {
  const res = await fetch(base + path);
  assert.equal(res.status, 404, path);
}
console.log("PASS Hosting contents, exclusions and script policy");
