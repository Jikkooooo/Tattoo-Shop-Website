import { initLayout } from "../ui/layout.js";
import { initLightbox } from "../ui/components.js";
import { requireAdmin } from "../services/auth-service.js";
import {
  subscribePendingFutureBookings,
  updateBookingStatus,
  formatBookingDetailsHtml
} from "../services/booking-service.js";
import { escapeHtml, showAlert, clearAlert, showToast, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const container = document.getElementById("bookingsContainer");
const alertBox = document.getElementById("alertBox");

function renderBookings(bookings) {
  if (bookings.length === 0) {
    container.innerHTML = `
      <p class="alert alert-info">No pending future bookings found.</p>
      <a href="profile.html" class="btn btn-secondary">Go Back</a>
      <a href="accepted-bookings.html" class="btn btn-secondary ml-2">Accepted Appointments</a>`;
    return;
  }

  const rowsHtml = bookings
    .map((b) => {
      const u = b.userSnapshot || {};
      return `
        <tr>
          <td>${escapeHtml(b.id.slice(0, 8))}</td>
          <td>${escapeHtml(b.bookService)}</td>
          <td>${escapeHtml(b.bookDate)}<br>${escapeHtml(b.bookTime)}</td>
          <td>${formatBookingDetailsHtml(b, escapeHtml)}</td>
          <td>
            <strong>Name:</strong> ${escapeHtml(`${u.fname || ""} ${u.lname || ""}`.trim() || "N/A")}<br>
            <strong>Username:</strong> ${escapeHtml(u.username || "N/A")}<br>
            <strong>Address:</strong> ${escapeHtml(u.address || "N/A")}<br>
            <strong>Contact:</strong> ${escapeHtml(u.contactNum || "N/A")}
          </td>
          <td>
            <button class="btn btn-success btn-sm btn-custom mb-2" data-action="Accepted" data-id="${escapeHtml(b.id)}">Accept</button>
            <button class="btn btn-danger btn-sm btn-custom" data-action="Rejected" data-id="${escapeHtml(b.id)}">Reject</button>
          </td>
        </tr>`;
    })
    .join("");

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-bordered">
        <thead>
          <tr>
            <th>ID</th>
            <th>Service</th>
            <th>Schedule</th>
            <th>Booking Details</th>
            <th>Client</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
    <div class="mt-3">
      <a href="profile.html" class="btn btn-secondary">Go Back</a>
      <a href="accepted-bookings.html" class="btn btn-secondary ml-2">Accepted Appointments</a>
    </div>`;

  initLightbox(".booking-ref-thumb");

  container.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const bookingId = btn.dataset.id;
      const status = btn.dataset.action;
      clearAlert(alertBox);
      btn.disabled = true;

      try {
        await updateBookingStatus(bookingId, status);
        showToast(`Booking marked as ${status}.`, status === "Accepted" ? "success" : "info");
      } catch (err) {
        showAlert(alertBox, formatFirebaseError(err));
        btn.disabled = false;
      }
    });
  });
}

requireAdmin("index.html").then((session) => {
  if (!session) return;
  subscribePendingFutureBookings(
    renderBookings,
    (err) => showAlert(alertBox, formatFirebaseError(err))
  );
});
