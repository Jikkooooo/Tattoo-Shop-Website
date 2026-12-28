import { initLayout } from "../ui/layout.js";
import { initLightbox } from "../ui/components.js";
import { getCachedGalleryItems, getGalleryItems } from "../services/gallery-service.js";
import { escapeHtml } from "../ui/helpers.js";

initLayout();

const galleryEl = document.getElementById("galleryGrid");
const filtersEl = document.getElementById("galleryFilters");
const category = galleryEl?.dataset.category;

let allItems = [];
let activeStyle = "All";

function renderSkeletons(count = 4) {
  if (!galleryEl) return;
  galleryEl.innerHTML = Array.from({ length: count })
    .map(() => `<div class="gallery-item skeleton-box"></div>`)
    .join("");
}

function renderGallery(items) {
  if (!galleryEl) return;
  const filtered =
    activeStyle === "All"
      ? items
      : items.filter((item) => (item.style || "").toLowerCase() === activeStyle.toLowerCase());

  if (filtered.length === 0) {
    galleryEl.innerHTML = `<p class="text-center w-100 text-muted py-5">No ${escapeHtml(activeStyle)} pieces uploaded yet.</p>`;
    return;
  }

  galleryEl.innerHTML = filtered
    .map(
      (item, idx) => `
      <div class="gallery-item">
        <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.name || category)}" loading="${idx < 4 ? "eager" : "lazy"}" decoding="async">
        <div class="gallery-overlay">
          <span class="gallery-overlay-title">${escapeHtml(item.name || (category === "tattoo" ? "Tattoo Work" : "Piercing Work"))}${item.style ? ` · ${escapeHtml(item.style)}` : ""}</span>
          <i class="fa-solid fa-up-right-and-down-left-from-center gallery-overlay-icon" aria-hidden="true"></i>
        </div>
      </div>`
    )
    .join("");

  initLightbox(".gallery-item img");
}

filtersEl?.querySelectorAll(".filter-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    filtersEl.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
    pill.classList.add("active");
    activeStyle = pill.dataset.style || "All";
    renderGallery(allItems);
  });
});

async function loadGallery() {
  if (!galleryEl || !category) return;

  const cached = getCachedGalleryItems(category);
  if (cached.length > 0) {
    allItems = cached;
    renderGallery(allItems);
  } else {
    renderSkeletons(4);
  }

  const fresh = await getGalleryItems(category);
  const freshIds = fresh.map((i) => `${i.id}:${i.style || ""}`).join(",");
  const cachedIds = cached.map((i) => `${i.id}:${i.style || ""}`).join(",");
  allItems = fresh;
  if (freshIds !== cachedIds) {
    renderGallery(allItems);
  }
}

loadGallery();
