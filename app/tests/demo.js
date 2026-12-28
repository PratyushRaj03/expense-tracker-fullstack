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
      const policy =
        headers["content-security-policy"] ||
        "default-src 'self'; script-src 'self' https://www.gstatic.com https://apis.google.com https://www.google.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdnjs.cloudflare.com; font-src 'self' https://fonts.gstatic.com https://cdnjs.cloudflare.com; img-src 'self' data: https://*.googleusercontent.com https://www.gstatic.com; connect-src 'self' https://*.googleapis.com https://open.er-api.com; frame-src 'self' https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ https://*.firebaseapp.com; frame-ancestors 'none';";
      headers["content-security-policy"] = policy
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
