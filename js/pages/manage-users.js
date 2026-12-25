import { initLayout } from "../ui/layout.js";
import { requireAdmin } from "../services/auth-service.js";
import { getAllUsers } from "../services/user-service.js";
import { escapeHtml, showAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchQuery");
const detailsBox = document.getElementById("userDetails");
const tableBody = document.getElementById("userTableBody");
const alertBox = document.getElementById("alertBox");

let allUsers = [];

function renderUsersTable(users) {
  if (users.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No users found</td></tr>`;
    return;
  }

  tableBody.innerHTML = users
    .map((u) => {
      const fullName = `${u.fname || ""} ${u.lname || ""}`.trim();
      return `
        <tr>
          <td>${escapeHtml(u.uid.slice(0, 8))}</td>
          <td>${escapeHtml(fullName)}</td>
          <td>${escapeHtml(u.email)}</td>
          <td>${escapeHtml(u.username)}</td>
          <td>${escapeHtml(u.address)}</td>
          <td>${escapeHtml(u.contactNum)}</td>
          <td>
            <a href="edit-profile.html?uid=${encodeURIComponent(u.uid)}" class="btn btn-primary btn-sm mr-2">Edit</a>
            <a href="delete-profile.html?uid=${encodeURIComponent(u.uid)}" class="btn btn-danger btn-sm">Delete</a>
          </td>
        </tr>`;
    })
    .join("");
}

function renderSearchMatch(queryText) {
  const q = queryText.trim().toLowerCase();
  if (!q) {
    detailsBox.innerHTML = "";
    renderUsersTable(allUsers);
    return;
  }

  const matches = allUsers.filter(
    (u) =>
      u.uid.toLowerCase().includes(q) ||
      (u.username || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q) ||
      `${u.fname || ""} ${u.lname || ""}`.toLowerCase().includes(q)
  );

  renderUsersTable(matches);

  if (matches.length === 0) {
    detailsBox.innerHTML = `<p>No user found matching <strong>${escapeHtml(queryText)}</strong>.</p>`;
    return;
  }

  const u = matches[0];
  detailsBox.innerHTML = `
    <ul class="alignMe">
      <li><p><b>UID</b> :&nbsp;${escapeHtml(u.uid)}</p></li>
      <li><p><b>Name</b> :&nbsp;${escapeHtml(`${u.fname || ""} ${u.lname || ""}`.trim())}</p></li>
      <li><p><b>Role</b> :&nbsp;${escapeHtml(u.role || "User")}</p></li>
      <li><p><b>Email</b> :&nbsp;${escapeHtml(u.email)}</p></li>
      <li><p><b>Username</b> :&nbsp;${escapeHtml(u.username)}</p></li>
      <li><p><b>Address</b> :&nbsp;${escapeHtml(u.address)}</p></li>
      <li><p><b>Contact</b> :&nbsp;${escapeHtml(u.contactNum)}</p></li>
    </ul>
    <a href="edit-profile.html?uid=${encodeURIComponent(u.uid)}" class="btn btn-primary mt-2 mr-2">Edit User</a>
    <a href="delete-profile.html?uid=${encodeURIComponent(u.uid)}" class="btn btn-danger mt-2">Delete User</a>
  `;
}

searchForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  renderSearchMatch(searchInput.value);
});

requireAdmin("index.html").then(async (session) => {
  if (!session) return;
  try {
    allUsers = await getAllUsers();
    renderUsersTable(allUsers);
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  }
});
