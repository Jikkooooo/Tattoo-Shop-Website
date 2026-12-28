import { initLayout } from "../ui/layout.js";
import { requireAuth } from "../services/auth-service.js";
import { getPendingFutureBookings, getAcceptedBookings } from "../services/booking-service.js";
import { getAllUsers } from "../services/user-service.js";
import { escapeHtml } from "../ui/helpers.js";

initLayout();

const avatarEl = document.getElementById("profileAvatar");
const controlsEl = document.getElementById("profileControls");
const bookCtaEl = document.getElementById("profileBookCta");
const detailsEl = document.getElementById("profileDetails");
const adminStatsEl = document.getElementById("adminStats");

async function loadAdminStats() {
  if (!adminStatsEl) return;
  adminStatsEl.innerHTML = `
    <div class="admin-stats-grid mb-4">
      <a href="bookings.html" class="stat-card"><span class="stat-value">…</span><span class="stat-label">Pending Bookings</span></a>
      <a href="accepted-bookings.html" class="stat-card"><span class="stat-value">…</span><span class="stat-label">Accepted Bookings</span></a>
      <a href="manage-users.html" class="stat-card"><span class="stat-value">…</span><span class="stat-label">Registered Users</span></a>
    </div>`;

  try {
    const [pending, accepted, users] = await Promise.all([
      getPendingFutureBookings(),
      getAcceptedBookings(),
      getAllUsers()
    ]);

    adminStatsEl.innerHTML = `
      <div class="admin-stats-grid mb-4">
        <a href="bookings.html" class="stat-card">
          <span class="stat-value">${pending.length}</span>
          <span class="stat-label">Pending Bookings</span>
        </a>
        <a href="accepted-bookings.html" class="stat-card">
          <span class="stat-value">${accepted.length}</span>
          <span class="stat-label">Accepted Bookings</span>
        </a>
        <a href="manage-users.html" class="stat-card">
          <span class="stat-value">${users.length}</span>
          <span class="stat-label">Registered Users</span>
        </a>
      </div>`;
  } catch {
    adminStatsEl.innerHTML = "";
  }
}

requireAuth("login.html").then((session) => {
  if (!session) return;
  const { user, profile } = session;
  const isAdmin = profile?.role === "Admin";

  if (avatarEl) {
    avatarEl.src = profile?.avatarUrl || "image/profile_img/pfp1.png";
  }

  if (controlsEl) {
    controlsEl.innerHTML = isAdmin
      ? `
        <ul class="sidenav">
          <li class="navlink"><i class="fa-regular fa-address-book"></i>&nbsp;&nbsp;&nbsp;<a href="manage-users.html">Manage Users</a></li>
          <li class="navlink"><i class="fa-regular fa-image"></i>&nbsp;&nbsp;&nbsp;<a href="gallery-upload.html">Upload Gallery</a></li>
          <li class="navlink"><i class="fa-regular fa-calendar-days"></i>&nbsp;&nbsp;&nbsp;<a href="bookings.html">Appointment Bookings</a></li>
          <li class="navlink"><i class="fa-regular fa-square-check"></i>&nbsp;&nbsp;&nbsp;<a href="accepted-bookings.html">Accepted Appointments</a></li>
        </ul>`
      : `
        <ul class="sidenav2">
          <li class="navlink2"><i class="fa-regular fa-pen-to-square"></i>&nbsp;&nbsp;&nbsp;<a href="edit-profile.html">Edit Profile</a></li>
          <li class="navlink2"><i class="fa-regular fa-trash-can"></i>&nbsp;&nbsp;&nbsp;<a href="delete-profile.html">Delete Account</a></li>
          <li class="navlink2"><i class="fa-regular fa-calendar-check"></i>&nbsp;&nbsp;&nbsp;<a href="booking-status.html">Booking Status</a></li>
        </ul>`;
  }

  if (bookCtaEl && !isAdmin) {
    bookCtaEl.innerHTML = `<div class="d-grid"><a class="btn btn-danger btn-sm mt-4 mb-2 w-100" id="btn-profile" href="appointment.html">Book appointment</a></div>`;
  }

  if (isAdmin) {
    loadAdminStats();
  }

  if (detailsEl) {
    if (isAdmin) {
      detailsEl.innerHTML = `
        <ul class="alignMe">
          <li><b>Role&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.fname || "Admin")} &nbsp;<i class="fa-solid fa-crown"></i></li>
          <li><b>Last Name&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.lname || "")}</li>
          <li><b>Email&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.email || user.email)}</li>
          <li><b>Contact Number&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.contactNum || "")}</li>
        </ul>`;
    } else {
      detailsEl.innerHTML = `
        <ul class="alignMe">
          <li><b>First Name&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.fname || "")}</li>
          <li><b>Last Name&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.lname || "")}</li>
          <li><b>Username&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.username || "")}</li>
          <li><b>Email&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.email || user.email)}</li>
          <li><b>Address&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.address || "")}</li>
          <li><b>Contact Number&nbsp;&nbsp;:&nbsp;&nbsp;</b> ${escapeHtml(profile?.contactNum || "")}</li>
        </ul>`;
    }
  }
});
