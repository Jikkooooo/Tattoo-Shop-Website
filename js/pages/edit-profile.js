import { initLayout } from "../ui/layout.js";
import { requireAuth } from "../services/auth-service.js";
import { getUserById, updateUserProfile } from "../services/user-service.js";
import { getQueryParam, showAlert, clearAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const form = document.getElementById("editProfileForm");
const alertBox = document.getElementById("alertBox");
const backLink = document.getElementById("backLink");
const submitBtn = document.getElementById("updateBtn");

let targetUid = null;

requireAuth("login.html").then(async (session) => {
  if (!session) return;
  const isAdmin = session.profile?.role === "Admin";
  const requestedUid = getQueryParam("uid");

  targetUid = isAdmin && requestedUid ? requestedUid : session.user.uid;

  if (backLink) {
    backLink.href = isAdmin && requestedUid ? "manage-users.html" : "profile.html";
    backLink.textContent = isAdmin && requestedUid ? "Back to Manage Users" : "Back to Profile";
  }

  try {
    const profile = await getUserById(targetUid);
    if (!profile) {
      showAlert(alertBox, "User record not found.");
      return;
    }
    form.edt_fname.value = profile.fname || "";
    form.edt_lname.value = profile.lname || "";
    form.edt_email.value = profile.email || "";
    form.edt_contactNum.value = profile.contactNum || "";
    form.edt_address.value = profile.address || "";
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  }
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(alertBox);

  if (!targetUid) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Updating...";

  try {
    await updateUserProfile(targetUid, {
      fname: form.edt_fname.value,
      lname: form.edt_lname.value,
      email: form.edt_email.value,
      contactNum: form.edt_contactNum.value,
      address: form.edt_address.value
    });
    showAlert(alertBox, "Profile updated successfully!", "success");
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Update";
  }
});
