// Cafe Corner Firebase connection
// Replace the placeholder values below with your Firebase Web App config.
// Firebase Console -> Project settings -> General -> Your apps -> SDK setup and configuration.

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, onSnapshot, query, orderBy,
  serverTimestamp, doc, updateDoc
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "PASTE_YOUR_FIREBASE_API_KEY",
  authDomain: "PASTE_YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "PASTE_YOUR_PROJECT_ID",
  storageBucket: "PASTE_YOUR_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "PASTE_YOUR_MESSAGING_SENDER_ID",
  appId: "PASTE_YOUR_FIREBASE_APP_ID"
};

const configured = !Object.values(firebaseConfig).some(v => String(v).startsWith("PASTE_"));
let db;
if (configured) {
  db = getFirestore(initializeApp(firebaseConfig));
} else {
  console.warn("Cafe Corner: Firebase config placeholders have not been replaced.");
}

function database() {
  if (!db) throw new Error("Firebase config missing. Add your Firebase Web App config in firebase.js.");
  return db;
}

export async function placeQrOrder({ tableName, items, customerNote = "" }) {
  const d = database();
  if (!/^Table [1-5]$/.test(tableName)) throw new Error("Invalid table. Use Table 1 to Table 5.");
  if (!Array.isArray(items) || !items.length) throw new Error("Your cart is empty.");
  const safeItems = items.map(i => ({
    name: String(i.name || "").slice(0, 100),
    size: String(i.size || "Regular").slice(0, 40),
    price: Number(i.price),
    qty: Math.max(1, Math.min(99, Number(i.qty) || 1))
  }));
  if (safeItems.some(i => !i.name || !Number.isFinite(i.price) || i.price < 0))
    throw new Error("Invalid menu item or price.");
  const total = safeItems.reduce((s, i) => s + i.price * i.qty, 0);
  const ref = await addDoc(collection(d, "qrOrders"), {
    tableName, items: safeItems, customerNote: String(customerNote).slice(0, 300),
    total, status: "new", createdAt: serverTimestamp()
  });
  return ref.id;
}

export function listenForQrOrders(onOrders, onError = console.error) {
  const q = query(collection(database(), "qrOrders"), orderBy("createdAt", "desc"));
  return onSnapshot(q, snap => onOrders(snap.docs.map(d => ({ id: d.id, ...d.data() }))), onError);
}

export async function updateQrOrderStatus(orderId, status) {
  const allowed = new Set(["new", "accepted", "preparing", "ready", "completed", "cancelled"]);
  if (!allowed.has(status)) throw new Error("Invalid order status.");
  await updateDoc(doc(database(), "qrOrders", orderId), { status });
}
