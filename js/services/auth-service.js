import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  deleteUser,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { auth, db, isFirebaseConfigured } from "../firebase-config.js";

const DEFAULT_AVATARS = [
  "image/profile_img/pfp1.png",
  "image/profile_img/pfp2.png",
  "image/profile_img/pfp3.png",
  "image/profile_img/pfp4.png"
];

function getRandomAvatar() {
  return DEFAULT_AVATARS[Math.floor(Math.random() * DEFAULT_AVATARS.length)];
}

export function getCurrentSession() {
  if (!isFirebaseConfigured) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      unsubscribe();
      if (!user) {
        resolve(null);
        return;
      }
      const profile = await fetchUserProfile(user.uid);
      resolve({ user, profile });
    });
  });
}

export function subscribeAuthState(callback) {
  if (!isFirebaseConfigured) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      callback(null);
      return;
    }
    const profile = await fetchUserProfile(user.uid);
    callback({ user, profile });
  });
}

export async function fetchUserProfile(uid) {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return { uid: snap.id, ...snap.data() };
}

export async function registerUser({ fname, lname, username, email, password, address, contactNum }) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const profile = {
    fname: fname.trim(),
    lname: lname.trim(),
    username: username.trim(),
    email: email.trim().toLowerCase(),
    address: address.trim(),
    contactNum: contactNum.trim(),
    role: "User",
    avatarUrl: getRandomAvatar(),
    createdAt: serverTimestamp()
  };

  await setDoc(doc(db, "users", cred.user.uid), profile);
  return { user: cred.user, profile: { uid: cred.user.uid, ...profile } };
}

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  const profile = await fetchUserProfile(cred.user.uid);
  return { user: cred.user, profile };
}

export async function logoutUser() {
  try { sessionStorage.removeItem("toxz_session_ui"); } catch {}
  await signOut(auth);
  window.location.href = "index.html";
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function deleteOwnAccount() {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated.");
  try { sessionStorage.removeItem("toxz_session_ui"); } catch {}
  await deleteDoc(doc(db, "users", user.uid));
  await deleteUser(user);
}

export async function requireAuth(redirectTo = "login.html") {
  const session = await getCurrentSession();
  if (!session) {
    window.location.href = redirectTo;
    return null;
  }
  return session;
}

export async function requireAdmin(redirectTo = "index.html") {
  const session = await getCurrentSession();
  if (!session) {
    window.location.href = "login.html";
    return null;
  }
  if (session.profile?.role !== "Admin") {
    window.location.href = redirectTo;
    return null;
  }
  return session;
}
