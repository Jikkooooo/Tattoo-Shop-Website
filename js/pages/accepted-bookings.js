import { initLayout } from "../ui/layout.js";
import { initLightbox } from "../ui/components.js";
import { requireAdmin } from "../services/auth-service.js";
import { getAcceptedBookings, formatBookingDetailsHtml } from "../services/booking-service.js";
import { escapeHtml, showAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const container = document.getElementById("acceptedBookingsContainer");
const alertBox = document.getElementById("alertBox");

requireAdmin("index.html").then(async (session) => {
  if (!session) return;

  try {
    const bookings = await getAcceptedBookings();

    if (bookings.length === 0) {
      container.innerHTML = `
        <p class="alert alert-info">No accepted bookings found.</p>
        <a href="profile.html" class="btn btn-secondary">Go Back</a>
        <a href="bookings.html" class="btn btn-secondary ml-2">Appointment Bookings</a>`;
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
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="mt-3">
        <a href="profile.html" class="btn btn-secondary">Go Back</a>
        <a href="bookings.html" class="btn btn-secondary ml-2">Appointment Bookings</a>
      </div>`;

    initLightbox(".booking-ref-thumb");
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  }
});
