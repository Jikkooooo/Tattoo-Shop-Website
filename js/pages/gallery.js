import { initLayout } from "../ui/layout.js";
import { initLightbox } from "../ui/components.js";
import { getCachedGalleryItems, getGalleryItems } from "../services/gallery-service.js";
import { escapeHtml } from "../ui/helpers.js";

initLayout();

const galleryEl = document.getElementById("galleryGrid");
const category = galleryEl?.dataset.category;

function renderGallery(items) {
  if (!galleryEl) return;
  if (items.length === 0) {
    galleryEl.innerHTML = `<p class="text-center w-100">No images found.</p>`;
    return;
  }

  galleryEl.innerHTML = items
    .map(
      (item, idx) => `
      <div class="gallery-item">
        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name || category)}" loading="${idx < 3 ? "eager" : "lazy"}" decoding="async">
      </div>`
    )
    .join("");

  initLightbox(".gallery-item img");
}

async function loadGallery() {
  if (!galleryEl || !category) return;

  const cached = getCachedGalleryItems(category);
  if (cached.length > 0) {
    renderGallery(cached);
  }

  const fresh = await getGalleryItems(category);
  const freshIds = fresh.map((i) => i.id).join(",");
  const cachedIds = cached.map((i) => i.id).join(",");
  if (freshIds !== cachedIds) {
    renderGallery(fresh);
  }
}

loadGallery();
