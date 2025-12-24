"use strict";

/**
 * Lightweight, client-side login UX:
 * - Validates inputs (email format + password length)
 * - Shows/Hide password toggle
 * - Disables submit button while "logging in"
 * - Simulates an API request (replace with real fetch)
 */

const $ = (selector, root = document) => root.querySelector(selector);

const form = $("#loginForm");
const emailInput = $("#email");
const passwordInput = $("#password");
const rememberInput = $("#remember");
const togglePasswordBtn = $("#togglePassword");
const messageEl = $("#formMessage");
const loginBtn = $("#loginBtn");

/**
 * Basic email regex (good enough for UI validation).
 * Server must still validate for real.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Set message text + style class.
 * @param {string} text
 * @param {"error"|"success"|""} type
 */
function setMessage(text, type = "") {
  messageEl.textContent = text;
  messageEl.classList.remove("message--error", "message--success");
  if (type === "error") messageEl.classList.add("message--error");
  if (type === "success") messageEl.classList.add("message--success");
}

/**
 * Mark/unmark input invalid for visual feedback.
 * @param {HTMLInputElement} input
 * @param {boolean} isInvalid
 */
function setInvalid(input, isInvalid) {
  input.classList.toggle("is-invalid", isInvalid);
}

/**
 * Validate current form values.
 * Returns an object with validity and normalized values.
 */
function validateForm() {
  const email = emailInput.value.trim();
  const password = passwordInput.value; // do not trim passwords

  const emailOk = EMAIL_RE.test(email);
  const passwordOk = password.length >= 8;

  setInvalid(emailInput, !emailOk);
  setInvalid(passwordInput, !passwordOk);

  if (!emailOk) return { ok: false, reason: "Please enter a valid email." };
  if (!passwordOk) return { ok: false, reason: "Password must be at least 8 characters." };

  return { ok: true, email, password, remember: rememberInput.checked };
}

/**
 * Simulated API call.
 * Replace with real fetch() to your backend endpoint.
 * @returns {Promise<{success: boolean, message: string}>}
 */
async function fakeLoginRequest({ email, password }) {
  // Simulate latency
  await new Promise((r) => setTimeout(r, 650));

  // Demo rule: accept only if password includes a number (example only)
  const looksValid = /\d/.test(password);

  if (!looksValid) {
    return { success: false, message: "Invalid credentials (demo rule: password must include a number)." };
  }
  return { success: true, message: `Logged in as ${email}` };
}

/**
 * Toggle password visibility for better UX.
 */
togglePasswordBtn.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";

  // Update button text + ARIA for accessibility
  togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
  togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
  togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

/**
 * Live validation: clear errors as user types.
 * Keeps UX responsive without being noisy.
 */
[emailInput, passwordInput].forEach((input) => {
  input.addEventListener("input", () => {
    // Re-validate silently; do not show message unless it was already shown
    const { ok } = validateForm();
    if (ok) setMessage(""); // clear banner message when everything is valid
  });
});

/**
 * Handle submit.
 */
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  setMessage(""); // clear old messages
  const result = validateForm();

  if (!result.ok) {
    setMessage(result.reason, "error");
    return;
  }

  // Disable submit to prevent double submits
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";

  try {
    // Replace fakeLoginRequest with real fetch:
    // const res = await fetch("/api/login", { method: "POST", headers: {...}, body: JSON.stringify(result) })
    // const data = await res.json()

    const data = await fakeLoginRequest(result);

    if (!data.success) {
      setMessage(data.message, "error");
      return;
    }

    setMessage(data.message, "success");

    // Example: redirect after success (uncomment when needed)
    // window.location.href = "/dashboard";
  } catch (err) {
    // Catch network or unexpected errors
    setMessage("Something went wrong. Please try again.", "error");
  } finally {
    // Restore button state
    loginBtn.disabled = false;
    loginBtn.textContent = "Sign in";
  }
});
