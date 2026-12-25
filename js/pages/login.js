import { initLayout } from "../ui/layout.js";
import { loginUser, resetPassword, getCurrentSession } from "../services/auth-service.js";
import { showAlert, clearAlert, showToast, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const form = document.getElementById("loginForm");
const alertBox = document.getElementById("alertBox");
const submitBtn = document.getElementById("loginSubmitBtn");
const forgotBtn = document.getElementById("forgotPasswordBtn");

forgotBtn?.addEventListener("click", async () => {
  clearAlert(alertBox);
  const email = form?.email.value.trim();
  if (!email) {
    showAlert(alertBox, "Enter your email address first, then click Forgot Password.", "info");
    return;
  }
  try {
    await resetPassword(email);
    showToast("Password reset link sent to your email!", "success");
    showAlert(alertBox, `Password reset link sent to ${email}. Check your inbox.`, "success");
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  }
});

getCurrentSession().then((session) => {
  if (session) window.location.href = "index.html";
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(alertBox);

  const email = form.email.value.trim();
  const password = form.pass.value;

  if (!email) {
    showAlert(alertBox, "Email is required.");
    return;
  }
  if (!password) {
    showAlert(alertBox, "Password is required.");
    return;
  }

  submitBtn.disabled = true;
  submitBtn.textContent = "Logging in...";

  try {
    await loginUser(email, password);
    window.location.href = "index.html";
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Login";
  }
});
