import { initLayout } from "../ui/layout.js";
import { registerUser, getCurrentSession } from "../services/auth-service.js";
import { showAlert, clearAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const form = document.getElementById("registerForm");
const alertBox = document.getElementById("alertBox");
const submitBtn = document.getElementById("registerSubmitBtn");

getCurrentSession().then((session) => {
  if (session) window.location.href = "profile.html";
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(alertBox);

  const data = {
    fname: form.fname.value.trim(),
    lname: form.lname.value.trim(),
    username: form.uname.value.trim(),
    password: form.pass.value,
    email: form.email.value.trim(),
    contactNum: form.contactNum.value.trim(),
    address: form.address.value.trim()
  };

  if (!data.fname) return showAlert(alertBox, "First name is required.");
  if (!data.lname) return showAlert(alertBox, "Last name is required.");
  if (!data.username) return showAlert(alertBox, "Username is required.");
  if (!data.email) return showAlert(alertBox, "Email is required.");
  if (!data.password || data.password.length < 6) {
    return showAlert(alertBox, "Password must be at least 6 characters.");
  }
  if (!data.contactNum) return showAlert(alertBox, "Contact number is required.");
  if (!data.address) return showAlert(alertBox, "Address is required.");

  submitBtn.disabled = true;
  submitBtn.textContent = "Creating Account...";

  try {
    await registerUser(data);
    showAlert(alertBox, "Your account has been created successfully! Redirecting...", "success");
    setTimeout(() => {
      window.location.href = "profile.html";
    }, 1000);
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Sign Up";
  }
});
