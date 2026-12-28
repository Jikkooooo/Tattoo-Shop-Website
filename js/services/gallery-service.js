import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { db, isFirebaseConfigured } from "../firebase-config.js";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_INPUT_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_DIMENSION_PX = 1000;
const MAX_FIRESTORE_DATA_URL_LENGTH = 900_000;

const LOCAL_FALLBACK_GALLERY = {
  tattoo: [
    { id: "sample-t1", name: "Compass & Whale", style: "Fine Line", imageUrl: "gallery/tattoo/665bcab339b99.webp", isSample: true },
    { id: "sample-t2", name: "Color Rose Piece", style: "Color", imageUrl: "gallery/tattoo/665bcae718292.webp", isSample: true },
    { id: "sample-t3", name: "Geometric Lion", style: "Black & Grey", imageUrl: "gallery/tattoo/665bcb2707efc.webp", isSample: true },
    { id: "sample-t4", name: "Botanical Silhouette", style: "Fine Line", imageUrl: "gallery/tattoo/665bcc07d0703.webp", isSample: true }
  ],
  piercing: [
    { id: "sample-p1", name: "Piercing Work 1", imageUrl: "gallery/piercing/665bc7c992721.webp", isSample: true },
    { id: "sample-p2", name: "Piercing Work 2", imageUrl: "gallery/piercing/665bc7d241af3.webp", isSample: true },
    { id: "sample-p3", name: "Piercing Work 3", imageUrl: "gallery/piercing/665bc7d9a1bba.webp", isSample: true },
    { id: "sample-p4", name: "Piercing Work 4", imageUrl: "gallery/piercing/665bc7e0cdc18.webp", isSample: true },
    { id: "sample-p5", name: "Piercing Work 5", imageUrl: "gallery/piercing/665bcaee0b9e8.webp", isSample: true },
    { id: "sample-p6", name: "Piercing Work 6", imageUrl: "gallery/piercing/665bcaf7534b1.webp", isSample: true },
    { id: "sample-p7", name: "Piercing Work 7", imageUrl: "gallery/piercing/665bcb32eded3.webp", isSample: true }
  ]
};

export function getCachedGalleryItems(category) {
  try {
    const raw = sessionStorage.getItem(`toxz_gallery_${category}`);
    if (raw) return JSON.parse(raw);
  } catch {

  }
  return LOCAL_FALLBACK_GALLERY[category] || [];
}

function compressImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid or corrupted image file."));
      img.onload = () => {
        let { width, height } = img;
        if (width > MAX_DIMENSION_PX || height > MAX_DIMENSION_PX) {
          const ratio = Math.min(MAX_DIMENSION_PX / width, MAX_DIMENSION_PX / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.8;
        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        while (dataUrl.length > MAX_FIRESTORE_DATA_URL_LENGTH && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }

        if (dataUrl.length > MAX_FIRESTORE_DATA_URL_LENGTH) {
          reject(new Error("Image is still too large after compression. Please choose a smaller image."));
          return;
        }

        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function getGalleryItems(category) {
  if (!isFirebaseConfigured) {
    return LOCAL_FALLBACK_GALLERY[category] || [];
  }

  try {
    const q = query(collection(db, "gallery"), where("category", "==", category));
    const snapshot = await getDocs(q);
    const items = snapshot.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

    const result = items.length > 0 ? items : LOCAL_FALLBACK_GALLERY[category] || [];
    try {
      sessionStorage.setItem(`toxz_gallery_${category}`, JSON.stringify(result));
    } catch {

    }
    return result;
  } catch (err) {
    console.warn("Falling back to local gallery assets:", err);
    return LOCAL_FALLBACK_GALLERY[category] || [];
  }
}

export async function uploadGalleryImage({ category, name, style = "", file }) {
  if (!["tattoo", "piercing"].includes(category)) {
    throw new Error("Invalid gallery category.");
  }
  if (!file) {
    throw new Error("Please select an image file.");
  }
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Invalid file type. Only JPG, PNG, and WebP images are allowed.");
  }
  if (file.size > MAX_INPUT_SIZE_BYTES) {
    throw new Error("Image size is too large (max 5 MB).");
  }

  const imageUrl = await compressImageToDataUrl(file);

  const item = {
    category,
    name: name.trim(),
    style: style.trim(),
    imageUrl,
    createdAt: serverTimestamp()
  };

  const docRef = await addDoc(collection(db, "gallery"), item);
  return { id: docRef.id, ...item };
}

export async function deleteGalleryImage(item) {
  if (item.isSample) return;
  await deleteDoc(doc(db, "gallery", item.id));
}
