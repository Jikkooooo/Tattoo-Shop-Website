import { initLayout } from "../ui/layout.js";
import { requireAdmin } from "../services/auth-service.js";
import { getGalleryItems, uploadGalleryImage, deleteGalleryImage } from "../services/gallery-service.js";
import { escapeHtml, showAlert, clearAlert, formatFirebaseError } from "../ui/helpers.js";

initLayout();

const form = document.getElementById("uploadForm");
const alertBox = document.getElementById("alertBox");
const tableBody = document.getElementById("uploadedGalleryBody");
const submitBtn = document.getElementById("uploadSubmitBtn");
const category = form?.dataset.category;

async function refreshGalleryTable() {
  if (!tableBody || !category) return;
  const items = await getGalleryItems(category);

  if (items.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" class="text-center">No images uploaded yet.</td></tr>`;
    return;
  }

  tableBody.innerHTML = items
    .map(
      (item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(item.name || "Untitled")}</td>
        <td><img src="${escapeHtml(item.imageUrl)}" width="160" alt="${escapeHtml(item.name || "")}" style="object-fit:cover;"></td>
        <td>
          ${
            !item.isSample
              ? `<button class="btn btn-danger btn-sm" data-delete-id="${escapeHtml(item.id)}">Delete</button>`
              : `<span class="text-muted small">Bundled sample</span>`
          }
        </td>
      </tr>`
    )
    .join("");

  tableBody.querySelectorAll("button[data-delete-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const item = items.find((i) => i.id === btn.dataset.deleteId);
      if (!item || !confirm(`Delete "${item.name}"?`)) return;
      btn.disabled = true;
      try {
        await deleteGalleryImage(item);
        showAlert(alertBox, "Image deleted.", "success");
        await refreshGalleryTable();
      } catch (err) {
        showAlert(alertBox, formatFirebaseError(err));
        btn.disabled = false;
      }
    });
  });
}

requireAdmin("index.html").then((session) => {
  if (!session) return;
  refreshGalleryTable();
});

form?.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAlert(alertBox);

  const name = form.name.value.trim();
  const style = form.style ? form.style.value : "";
  const file = form.image.files[0];

  if (!name) return showAlert(alertBox, "Please enter an image name.");
  if (!file) return showAlert(alertBox, "Please select an image file.");

  submitBtn.disabled = true;
  submitBtn.textContent = "Uploading...";

  try {
    await uploadGalleryImage({ category, name, style, file });
    showAlert(alertBox, "Image uploaded successfully!", "success");
    form.reset();
    await refreshGalleryTable();
  } catch (err) {
    showAlert(alertBox, formatFirebaseError(err));
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Submit";
  }
});
