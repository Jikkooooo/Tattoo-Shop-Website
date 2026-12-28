import { initLayout } from "../ui/layout.js";
import { initLightbox } from "../ui/components.js";
import { requireAuth } from "../services/auth-service.js";
import {
  subscribeUserBookings,
  cancelBooking,
  formatBookingDetailsHtml
} from "../services/booking-service.js";
import { escapeHtml, showAlert, showToast, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const container = document.getElementById("bookingStatusContainer");
const alertBox = document.getElementById("alertBox");

function getStatusClass(status) {
  if (status === "Accepted") return "status-accepted";
  if (status === "Rejected") return "status-rejected";
  return "status-pending";
}

requireAuth("login.html").then((session) => {
  if (!session) return;
  const isAdmin = session.profile?.role === "Admin";

  subscribeUserBookings(
    session.user.uid,
    (bookings) => {
      if (bookings.length === 0) {
        container.innerHTML = `
          <div class="text-center py-5">
            <p class="mb-4">No bookings found.</p>
            <a href="appointment.html" class="btn btn-danger">Book an Appointment</a>
          </div>`;
        return;
      }

      const rowsHtml = bookings
        .map((b) => {
          const status = b.status || "Pending";
          const actionHtml =
            status === "Pending"
              ? `<button class="btn btn-secondary btn-sm" data-cancel-id="${escapeHtml(b.id)}">Cancel</button>`
              : `<span class="text-muted small">—</span>`;
          return `
            <tr>
              <td>${escapeHtml(b.id.slice(0, 8))}</td>
              <td>${escapeHtml(b.bookService)}</td>
              <td>${escapeHtml(b.bookDate)}<br>${escapeHtml(b.bookTime)}</td>
              <td>${formatBookingDetailsHtml(b, escapeHtml)}</td>
              <td class="${getStatusClass(status)} font-weight-bold text-center">${escapeHtml(status)}</td>
              <td class="text-center">${actionHtml}</td>
            </tr>`;
        })
        .join("");

      container.innerHTML = `
        <h2 class="mb-4 text-center">Booking Status</h2>
        <div class="table-responsive">
          <table class="table table-bordered">
            <thead>
              <tr>
                <th>ID</th>
                <th>Service</th>
                <th>Schedule</th>
                <th>Booking Details</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div class="mt-3">
          <a href="profile.html" class="btn btn-light">Go Back</a>
          ${isAdmin ? `<a href="bookings.html" class="btn btn-light ml-2">Appointment Bookings</a>` : ""}
        </div>`;

      initLightbox(".booking-ref-thumb");

      container.querySelectorAll("button[data-cancel-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          if (!confirm("Cancel this pending appointment?")) return;
          btn.disabled = true;
          btn.textContent = "Cancelling...";
          try {
            await cancelBooking(btn.dataset.cancelId);
            showToast("Appointment cancelled.", "info");
          } catch (err) {
            showAlert(alertBox, formatFirebaseError(err));
            btn.disabled = false;
            btn.textContent = "Cancel";
          }
        });
      });
    },
    (err) => showAlert(alertBox, formatFirebaseError(err))
  );
});
