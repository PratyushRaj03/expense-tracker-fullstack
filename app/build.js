import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
  lstatSync,
} from "node:fs";
import { dirname, join } from "node:path";

const files = [
  "index.html",
  "404.html",
  "dashboard.html",
  "login.html",
  "signup.html",
  "forgot-password.html",
  "css/tokens.css",
  "css/base.css",
  "css/style.css",
  "css/dashboard.css",
  "assets/folio.svg",
  "assets/dashboard-preview-v2.1.png",
  "assets/og-image.png",
  "js/access.js",
  "js/auth-errors.js",
  "js/security-utils.js",
  "js/dashboard.js",
  "js/finance.js",
  "js/firebase-config.js",
];
const output = "dist";
const deploy = process.argv.includes("--deploy");
let config;
if (deploy) {
  const { FIREBASE_WEB_CONFIG_FILE, GCLOUD_PROJECT } = process.env;
  if (!FIREBASE_WEB_CONFIG_FILE || !GCLOUD_PROJECT)
    throw Error(
      "Deployment needs an external Firebase web config and a Firebase CLI project.",
    );
  const input = JSON.parse(readFileSync(FIREBASE_WEB_CONFIG_FILE, "utf8"));
  if (
    input.projectId !== GCLOUD_PROJECT ||
    input.projectId.startsWith("demo-") ||
    input.projectId === "YOUR_PROJECT_ID"
  )
    throw Error("Firebase web project does not match a deployable target.");
  config = {};
  for (const key of [
    "apiKey",
    "authDomain",
    "projectId",
    "appId",
    "storageBucket",
    "messagingSenderId",
  ]) {
    const v = input[key];
    if (typeof v !== "string" || !v || v.startsWith("YOUR_"))
      throw Error("Missing web configuration field " + key);
    config[key] = v;
  }
}
// Never include unexpected output, follow symlinks or remove unrecognized files.
mkdirSync(output, { recursive: true });
function verify(dir) {
  const path = join(output, dir);
  if (lstatSync(path).isSymbolicLink()) throw Error("Unexpected output link");
  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const relative = dir ? dir + "/" + entry.name : entry.name;
    if (entry.isDirectory() && files.some((f) => f.startsWith(relative + "/")))
      verify(relative);
    else if (!entry.isFile() || !files.includes(relative))
      throw Error("Unexpected build output " + relative);
  }
}
verify("");
for (const file of files) {
  const binary = file.endsWith(".png");
  let data = readFileSync(file, binary ? undefined : "utf8");
  if (file === "js/firebase-config.js") {
    if (!data.includes("YOUR_PROJECT_ID"))
      throw Error("Keep source configuration sanitized.");
    if (config) {
      const match = /const firebaseConfig = \{[^}]+\};/;
      if (!match.test(data))
        throw Error("Unrecognized Firebase config template");
      data = data.replace(
        match,
        () => "const firebaseConfig = " + JSON.stringify(config) + ";",
      );
    }
  }
  const destination = join(output, file);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, data);
}
verify("");
console.log(
  "Prepared " +
    files.length +
    " Hosting files for " +
    (deploy ? "selected Firebase project" : "local testing"),
);
