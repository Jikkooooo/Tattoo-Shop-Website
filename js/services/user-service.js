import {
  collection,
  doc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { db } from "../firebase-config.js";

const usersCol = () => collection(db, "users");

export async function getAllUsers() {
  const snapshot = await getDocs(usersCol());
  return snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

export async function getUserById(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() };
}

export async function updateUserProfile(uid, { fname, lname, email, address, contactNum }) {
  await updateDoc(doc(db, "users", uid), {
    fname: fname.trim(),
    lname: lname.trim(),
    email: email.trim().toLowerCase(),
    address: address.trim(),
    contactNum: contactNum.trim()
  });
}

export async function deleteUserProfileDoc(uid) {
  await deleteDoc(doc(db, "users", uid));
}
