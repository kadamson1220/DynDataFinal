import {
  addDoc, collection, deleteDoc, doc, onSnapshot, query,
  serverTimestamp, updateDoc, where,
} from "firebase/firestore";
import { db } from "./firebaseConfig";

function discoveriesCollection() {
  return collection(db, "discoveries");
}

export function listenToDiscoveries(userId, onChange, onError) {
  const userQuery = query(discoveriesCollection(), where("userId", "==", userId));
  return onSnapshot(userQuery, (snapshot) => {
    const items = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    items.sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
    onChange(items);
  }, onError);
}

export function createDiscovery(userId, fields) {
  return addDoc(discoveriesCollection(), { ...fields, userId, createdAt: serverTimestamp() });
}

export function updateDiscovery(id, fields) {
  return updateDoc(doc(db, "discoveries", id), fields);
}

export function deleteDiscovery(id) {
  return deleteDoc(doc(db, "discoveries", id));
}
