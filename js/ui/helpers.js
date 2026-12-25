export function escapeHtml(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function showAlert(container, message, type = "danger") {
  if (!container) return;
  container.innerHTML = `<div class="alert alert-${escapeHtml(type)}" role="alert">${escapeHtml(message)}</div>`;
}

export function clearAlert(container) {
  if (!container) return;
  container.innerHTML = "";
}

export function showToast(message, type = "info", durationMs = 3500) {
  let container = document.getElementById("toxz-toast-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "toxz-toast-container";
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast-item toast-${escapeHtml(type)}`;
  toast.textContent = message;
  container.appendChild(toast);

  window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    window.setTimeout(() => toast.remove(), 260);
  }, durationMs);
}

export function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function getTodayIsoDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatFirebaseError(err) {
  const code = err?.code || "";
  const map = {
    "auth/email-already-in-use": "That email address is already registered.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters long.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/user-not-found": "Incorrect email or password.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
    "auth/requires-recent-login": "For security, please log out and log back in before deleting your account.",
    "permission-denied": "You do not have permission to perform this action."
  };
  return map[code] || err?.message || "Something went wrong. Please try again.";
}
