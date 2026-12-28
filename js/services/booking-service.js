import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  getDocs,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { db } from "../firebase-config.js";
import { getTodayIsoDate } from "../ui/helpers.js";

const bookingsCol = () => collection(db, "bookings");
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

function compressReferenceImage(file) {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      reject(new Error("Reference image must be JPG, PNG, or WebP."));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error("Reference image must be under 5 MB."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read reference image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid reference image."));
      img.onload = () => {
        const maxDim = 800;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);

        let quality = 0.75;
        let dataUrl = canvas.toDataURL("image/webp", quality);
        if (!dataUrl.startsWith("data:image/webp")) {
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        while (dataUrl.length > 500_000 && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL("image/jpeg", quality);
        }
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export async function createBooking({
  userId,
  profile,
  service,
  bookDate,
  bookTime,
  message,
  details = {},
  referenceFile = null
}) {
  const dupQuery = query(
    bookingsCol(),
    where("userId", "==", userId),
    where("bookDate", "==", bookDate)
  );
  const existing = await getDocs(dupQuery);
  if (!existing.empty) {
    throw new Error("You already have a booking for this date.");
  }

  let referenceImage = "";
  if (referenceFile) {
    referenceImage = await compressReferenceImage(referenceFile);
  }

  const bookingData = {
    userId,
    bookService: service,
    bookDate,
    bookTime,
    bookMsg: message.trim(),
    details: {
      ...details,
      referenceImage
    },
    status: "Pending",
    userSnapshot: {
      fname: profile?.fname || "",
      lname: profile?.lname || "",
      username: profile?.username || "",
      address: profile?.address || "",
      contactNum: profile?.contactNum || ""
    },
    createdAt: serverTimestamp()
  };

  const ref = await addDoc(bookingsCol(), bookingData);
  return { id: ref.id, ...bookingData };
}

export async function getUserBookings(userId) {
  const q = query(bookingsCol(), where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.bookDate || "").localeCompare(a.bookDate || ""));
}

export function subscribeUserBookings(userId, onData, onError) {
  const q = query(bookingsCol(), where("userId", "==", userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.bookDate || "").localeCompare(a.bookDate || ""));
      onData(list);
    },
    onError
  );
}

export function subscribePendingFutureBookings(onData, onError) {
  const q = query(bookingsCol(), where("status", "==", "Pending"));
  return onSnapshot(
    q,
    (snapshot) => {
      const today = getTodayIsoDate();
      const list = snapshot.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((b) => (b.bookDate || "") >= today)
        .sort((a, b) => {
          const dateCmp = (b.bookDate || "").localeCompare(a.bookDate || "");
          return dateCmp !== 0 ? dateCmp : (b.bookTime || "").localeCompare(a.bookTime || "");
        });
      onData(list);
    },
    onError
  );
}

export async function getPendingFutureBookings() {
  const today = getTodayIsoDate();
  const q = query(bookingsCol(), where("status", "==", "Pending"));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((b) => (b.bookDate || "") >= today)
    .sort((a, b) => {
      const dateCmp = (b.bookDate || "").localeCompare(a.bookDate || "");
      return dateCmp !== 0 ? dateCmp : (b.bookTime || "").localeCompare(a.bookTime || "");
    });
}

export async function getAcceptedBookings() {
  const q = query(bookingsCol(), where("status", "==", "Accepted"));
  const snapshot = await getDocs(q);
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.bookDate || "").localeCompare(a.bookDate || ""));
}

export async function updateBookingStatus(bookingId, status) {
  if (!["Accepted", "Rejected", "Pending"].includes(status)) {
    throw new Error("Invalid booking status.");
  }
  await updateDoc(doc(db, "bookings", bookingId), {
    status,
    updatedAt: serverTimestamp()
  });
}

export async function cancelBooking(bookingId) {
  await deleteDoc(doc(db, "bookings", bookingId));
}

export function formatBookingDetailsHtml(booking, escapeHtml) {
  const d = booking.details || {};
  const parts = [];
  if (d.placement) parts.push(`<strong>Placement:</strong> ${escapeHtml(d.placement)}`);
  if (d.size) parts.push(`<strong>Size:</strong> ${escapeHtml(d.size)}`);
  if (d.style) parts.push(`<strong>Style:</strong> ${escapeHtml(d.style)}`);
  if (d.budget) parts.push(`<strong>Budget:</strong> ${escapeHtml(d.budget)}`);
  if (d.piercingArea) parts.push(`<strong>Area:</strong> ${escapeHtml(d.piercingArea)}`);
  if (d.jewelry) parts.push(`<strong>Jewelry:</strong> ${escapeHtml(d.jewelry)}`);
  if (d.firstTime) parts.push(`<strong>First Time:</strong> ${escapeHtml(d.firstTime)}`);
  if (d.paymentMethod) parts.push(`<strong>Payment:</strong> ${escapeHtml(d.paymentMethod)}`);
  if (booking.bookMsg) parts.push(`<strong>Notes:</strong> ${escapeHtml(booking.bookMsg)}`);

  let html = parts.join("<br>");
  if (d.referenceImage) {
    html += `<img src="${escapeHtml(d.referenceImage)}" alt="Reference Image" class="booking-ref-thumb">`;
  }
  return html || "—";
}
