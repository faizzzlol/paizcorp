/**
 * shop-firebase.js — PaizShop's link to The LoL Firebase project.
 *
 * PaizShop uses the same Firebase project as the government portal
 * (thelegendoflegiona/gov), so shop admins sign in with their gov admin
 * accounts and everything is protected by Firestore security rules.
 * The rules for the shop's collections are in docs/paizshop-firebase.md.
 *
 * Collections
 *   paizshop_products/{id}         catalogue — anyone can read, admins write
 *   paizshop_orders/{ORD-XXXXXXXX} full order — anyone can create, only admins read
 *   paizshop_order_status/{id}     { status, updatedAt } — anyone can look up one
 *                                  order by its ID, nobody but admins can list them
 *
 * Admins: a doc at admins/{uid} (same as gov). A missing role counts as
 * super-admin, like gov's auth-guard.js. Role "paizshop-admin" gives shop-only
 * access.
 *
 * Load with a dynamic import from classic scripts:
 *   const fb = await import('./assets/js/shop-firebase.js');
 */
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js';
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc,
  onSnapshot, query, orderBy, writeBatch, runTransaction, serverTimestamp,
} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js';

/* Same public web config as gov (safe to publish; access is enforced by rules). */
const FB_CONFIG = {
  apiKey:            'AIzaSyAgrLJDO8F6yyVLFubiZdRGiEl5ICRSAdQ',
  authDomain:        'the-legend-of-legiona-the-lol.firebaseapp.com',
  projectId:         'the-legend-of-legiona-the-lol',
  storageBucket:     'the-legend-of-legiona-the-lol.firebasestorage.app',
  messagingSenderId: '29247096448',
  appId:             '1:29247096448:web:370f536ad630c088b94865',
};

export const app  = getApps().length ? getApps()[0] : initializeApp(FB_CONFIG);
export const db   = getFirestore(app);
export const auth = getAuth(app);

export const COL = {
  products: 'paizshop_products',
  orders:   'paizshop_orders',
  status:   'paizshop_order_status',
};
export const SHOP_ROLES = ['super-admin', 'paizshop-admin'];
export const STATUSES   = ['pending', 'confirmed', 'delivered', 'cancelled'];
/* Orders in these states have taken stock off the shelf. */
export const holdsStock = s => s === 'confirmed' || s === 'delivered';

/* ── Products ───────────────────────────────────────────── */

/** Live catalogue. Calls onData(list) on every change, onError(err) once if reading fails. */
export function watchProducts(onData, onError) {
  return onSnapshot(
    query(collection(db, COL.products), orderBy('name')),
    snap => onData(snap.docs.map(d => ({ ...d.data(), id: d.id }))),
    err => onError && onError(err),
  );
}

export async function getProducts() {
  const snap = await getDocs(collection(db, COL.products));
  return snap.docs.map(d => ({ ...d.data(), id: d.id }));
}

const PRODUCT_FIELDS = ['name', 'price', 'unit', 'stock', 'image', 'category', 'listed', 'description', 'sold'];
function cleanProduct(p) {
  const out = {};
  for (const k of PRODUCT_FIELDS) if (p[k] !== undefined) out[k] = p[k];
  out.price = Math.max(0, Math.floor(Number(out.price) || 0));
  out.stock = Math.max(0, Math.floor(Number(out.stock) || 0));
  out.sold  = Math.max(0, Math.floor(Number(out.sold)  || 0));
  out.listed = out.listed !== false;
  out.updatedAt = serverTimestamp();
  return out;
}
export const saveProduct   = (id, p)     => setDoc(doc(db, COL.products, id), cleanProduct(p));
export const updateProduct = (id, patch) => updateDoc(doc(db, COL.products, id), { ...patch, updatedAt: serverTimestamp() });
export const deleteProduct = id          => deleteDoc(doc(db, COL.products, id));

/* ── Orders (customer side) ─────────────────────────────── */

/** ORD- plus 8 random letters/digits (no 0/O/1/I), so IDs can't be guessed. */
export function newOrderId() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rnd = crypto.getRandomValues(new Uint8Array(8));
  return 'ORD-' + Array.from(rnd, b => abc[b % abc.length]).join('');
}

/**
 * Save a new order and its public status entry in one write.
 * order: { ign, discord, delivery, server, location, notes, items:[{id,name,qty,price}], total }
 */
export async function placeOrder(order) {
  const id = newOrderId();
  const batch = writeBatch(db);
  batch.set(doc(db, COL.orders, id), {
    ign: order.ign, discord: order.discord, delivery: order.delivery,
    server: order.server || '', location: order.location || '', notes: order.notes || '',
    items: order.items.map(i => ({ id: String(i.id), name: String(i.name), qty: Math.floor(i.qty), price: Math.floor(i.price) })),
    total: Math.floor(order.total),
    status: 'pending',
    source: 'web',
    createdAt: serverTimestamp(),
  });
  batch.set(doc(db, COL.status, id), { status: 'pending', updatedAt: serverTimestamp() });
  await batch.commit();
  return id;
}

/** Status of one order, or null if the ID isn't known. */
export async function getOrderStatus(id) {
  const s = await getDoc(doc(db, COL.status, id));
  if (!s.exists()) return null;
  const d = s.data();
  return { status: d.status || 'pending', updatedAt: d.updatedAt ? d.updatedAt.toDate() : null, note: d.note || '' };
}

/* ── Admin ──────────────────────────────────────────────── */

export { onAuthStateChanged, signOut, sendPasswordResetEmail };
export const signIn = (email, pass) => signInWithEmailAndPassword(auth, email, pass);

/** Returns { uid, email, role } if the signed-in user may run the shop, else null. */
export async function getShopAdmin(user) {
  if (!user) return null;
  const snap = await getDoc(doc(db, 'admins', user.uid));
  if (!snap.exists()) return null;
  const role = snap.data().role || 'super-admin';
  return SHOP_ROLES.includes(role) ? { uid: user.uid, email: user.email, role } : null;
}

export function watchOrders(onData, onError) {
  return onSnapshot(
    query(collection(db, COL.orders), orderBy('createdAt', 'desc')),
    snap => onData(snap.docs.map(d => ({ ...d.data(), id: d.id }))),
    err => onError && onError(err),
  );
}

/**
 * Change an order's status and keep stock in step, all in one transaction:
 * moving into confirmed/delivered takes the items off stock (fails if there
 * isn't enough), moving back to pending/cancelled puts them back.
 * Returns { stockChanged }.
 */
export async function setOrderStatus(id, next, note) {
  if (!STATUSES.includes(next)) throw new Error('Unknown status');
  return runTransaction(db, async tx => {
    const oRef = doc(db, COL.orders, id);
    const oSnap = await tx.get(oRef);
    if (!oSnap.exists()) throw new Error('Order not found');
    const order = oSnap.data();
    const prev = order.status || 'pending';
    const dir = !holdsStock(prev) && holdsStock(next) ? -1 : holdsStock(prev) && !holdsStock(next) ? 1 : 0;

    // Add up quantities per product, then read every product before writing (transaction rule).
    const qtyById = new Map();
    if (dir) for (const it of order.items || []) {
      if (!it.id) continue;
      qtyById.set(it.id, (qtyById.get(it.id) || 0) + (Number(it.qty) || 0));
    }
    const reads = [];
    for (const [pid, qty] of qtyById) {
      const pRef = doc(db, COL.products, pid);
      reads.push({ pRef, qty, snap: await tx.get(pRef) });
    }
    for (const { pRef, qty, snap } of reads) {
      if (!snap.exists()) continue; // product was deleted; nothing to adjust
      const p = snap.data();
      const stock = Number(p.stock) || 0, sold = Number(p.sold) || 0;
      if (dir < 0 && stock < qty) throw new Error(`Not enough ${p.name}: ${stock} in stock, order needs ${qty}`);
      tx.update(pRef, { stock: stock + dir * qty, sold: Math.max(0, sold - dir * qty), updatedAt: serverTimestamp() });
    }
    const now = serverTimestamp();
    tx.update(oRef, { status: next, statusUpdatedAt: now });
    const statusDoc = { status: next, updatedAt: now };
    if (note !== undefined) statusDoc.note = String(note).slice(0, 300);
    tx.set(doc(db, COL.status, id), statusDoc, { merge: true });
    return { stockChanged: reads.length > 0, prev };
  });
}

/** Admin: add or overwrite an order by hand (e.g. one taken over Discord DM). */
export async function saveOrderByAdmin(id, order, isNew) {
  const batch = writeBatch(db);
  const data = { ...order, updatedAt: serverTimestamp() };
  if (isNew) { data.createdAt = serverTimestamp(); data.source = data.source || 'manual'; }
  batch.set(doc(db, COL.orders, id), data, { merge: !isNew });
  batch.set(doc(db, COL.status, id), { status: order.status || 'pending', updatedAt: serverTimestamp() }, { merge: true });
  await batch.commit();
}

export async function deleteOrder(id) {
  const batch = writeBatch(db);
  batch.delete(doc(db, COL.orders, id));
  batch.delete(doc(db, COL.status, id));
  await batch.commit();
}

/** One-time move of products.json into Firestore. Skips IDs that already exist. */
export async function importProducts(list) {
  const existing = new Set((await getProducts()).map(p => p.id));
  const batch = writeBatch(db);
  let n = 0;
  for (const p of list) {
    const id = String(p.id || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (!id || existing.has(id)) continue;
    batch.set(doc(db, COL.products, id), cleanProduct(p));
    n++;
  }
  if (n) await batch.commit();
  return n;
}
