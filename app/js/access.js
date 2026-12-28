import * as guard from "./security-utils.js";
import { getErrorMessage } from "./auth-errors.js";
const f = document.forms[0],
  fields = f.elements,
  status = f.querySelector("output"),
  button = f.querySelector("button");
const login = f.id === "login",
  signup = f.id === "signup";
if (login) {
  fields.email.value = localStorage.getItem("rememberEmail") || "";
  fields.remember.checked = !!fields.email.value;
}
if (fields.reveal)
  fields.reveal.onchange = () => {
    for (const input of [fields.password, fields.confirmation])
      if (input) input.type = fields.reveal.checked ? "text" : "password";
  };
try {
  const api = await import("./firebase-config.js");
  status.textContent = location.search.includes("timeout")
    ? "Signed out after 20 minutes of inactivity."
    : "";
  button.disabled = false;
  f.onsubmit = async (e) => {
    e.preventDefault();
    const email = fields.email.value.trim(),
      password = fields.password?.value;
    button.disabled = true;
    status.textContent = "Please wait…";
    try {
      if (login) {
        const limit = guard.checkLoginRateLimit(email);
        if (limit.isLocked) return (status.textContent = limit.message);
        try {
          await api.signInWithEmailAndPassword(api.auth, email, password);
        } catch (err) {
          guard.recordFailedLoginAttempt(email);
          throw err;
        }
        guard.clearLoginRateLimit(email);
        if (fields.remember.checked)
          localStorage.setItem("rememberEmail", email);
        else localStorage.removeItem("rememberEmail");
      } else if (signup) {
        const name = fields.fullName.value.trim(),
          check = guard.validatePasswordSecurity(password);
        if (name.length < 2)
          return (status.textContent = "Enter at least two letters.");
        if (!check.isValid)
          return (status.textContent = check.errors.join(" "));
        if (password !== fields.confirmation.value)
          return (status.textContent = "Passwords must match.");
        const { user } = await api.createUserWithEmailAndPassword(
          api.auth,
          email,
          password,
        );
        try {
          await api.setDoc(api.doc(api.db, "users", user.uid), {
            name,
            email: user.email,
            createdAt: new Date().toISOString(),
            totalExpenses: 0,
          });
        } catch {
          return (status.textContent =
            "Account created. Profile setup failed. Sign in again to retry.");
        }
      } else {
        const limit = guard.checkPasswordResetLimit(email);
        if (!limit.allowed) return (status.textContent = limit.message);
        guard.recordPasswordResetAttempt(email);
        try {
          await api.sendPasswordResetEmail(api.auth, email);
        } catch (err) {
          if (err.code !== "auth/user-not-found") throw err;
        }
        return (status.textContent =
          "If the address is registered, check your inbox for a reset link.");
      }
      location.replace("dashboard.html");
    } catch (err) {
      status.textContent = getErrorMessage(err);
    } finally {
      button.disabled = false;
    }
  };
} catch {
  status.textContent =
    "Sign-in service unavailable. Check your connection and Firebase setup.";
}
