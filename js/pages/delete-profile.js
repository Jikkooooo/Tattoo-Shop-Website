import { initLayout } from "../ui/layout.js";
import { requireAuth, deleteOwnAccount } from "../services/auth-service.js";
import { getUserById, deleteUserProfileDoc } from "../services/user-service.js";
import { getQueryParam, escapeHtml, showAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const container = document.getElementById("deleteContainer");
const alertBox = document.getElementById("alertBox");

requireAuth("login.html").then(async (session) => {
  if (!session) return;
  const isAdmin = session.profile?.role === "Admin";
  const requestedUid = getQueryParam("uid");
  const isDeletingOther = isAdmin && requestedUid && requestedUid !== session.user.uid;
  const targetUid = isDeletingOther ? requestedUid : session.user.uid;

  try {
    const profile = await getUserById(targetUid);
    if (!profile) {
      showAlert(alertBox, "User record not found.");
      return;
    }

    const displayName = `${profile.fname || ""} ${profile.lname || ""}`.trim() || profile.email;
    const cancelHref = isDeletingOther ? "manage-users.html" : "profile.html";

    container.innerHTML = `
      <div class="text-center">
        <h2>Delete Account</h2>
        <p class="mt-3">Are you sure you want to delete <strong>${escapeHtml(displayName)}</strong> (${escapeHtml(profile.email || targetUid)})?</p>
        <p class="text-warning small">This action cannot be undone.</p>
        <div class="mt-4">
          <button id="confirmDeleteBtn" class="btn btn-danger mr-2">Confirm Deletion</button>
          <a href="${cancelHref}" class="btn btn-secondary">Cancel</a>
        </div>
      </div>
    `;

    document.getElementById("confirmDeleteBtn").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = "Deleting...";

      try {
        if (isDeletingOther) {
          await deleteUserProfileDoc(targetUid);
          showAlert(alertBox, `User "${displayName}" has been deleted from Firestore.`, "success");
          setTimeout(() => {
            window.location.href = "manage-users.html";
          }, 1200);
        } else {
          await deleteOwnAccount();
          showAlert(alertBox, "Your account has been deleted. Redirecting...", "success");
          setTimeout(() => {
            window.location.href = "index.html";
          }, 1200);
        }
      } catch (err) {
        showAlert(alertBox, formatFirebaseError(err));
        btn.disabled = false;
        btn.textContent = "Confirm Deletion";
      }
    });
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  }
});
