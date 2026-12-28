import { readFileSync } from "node:fs";
export const base = "http://127.0.0.1:5100/";
export async function configureDemo(
  p,
  port = Number(process.env.RULES_PORT || 8080),
  longPolling = false,
) {
  await p.route(base + "**", async (route) => {
    const req = route.request();
    if (req.url().endsWith("firebase-config.js")) {
      const sdk = "https://www.gstatic.com/firebasejs/10.8.0/firebase-";
      const body =
        readFileSync("js/firebase-config.example.js", "utf8")
          .replaceAll("YOUR_PROJECT_ID", "demo-expense-tracker-security")
          .replace("YOUR_FIREBASE_API_KEY", "demo-key")
          .replace(
            "getFirestore,",
            longPolling ? "initializeFirestore," : "getFirestore,",
          )
          .replace(
            "getFirestore(app)",
            longPolling
              ? "initializeFirestore(app,{experimentalForceLongPolling:true,useFetchStreams:false})"
              : "getFirestore(app)",
          ) +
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
      headers["content-security-policy"] = headers["content-security-policy"]
        .replace("frame-src", "frame-src http://127.0.0.1:9099")
        .replace(
          "connect-src",
          "connect-src http://127.0.0.1:9099 http://127.0.0.1:" + port,
        );
      return route.fulfill({ response, headers });
    }
    await route.continue();
  });
}
