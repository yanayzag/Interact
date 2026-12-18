import { initializeApp } from 'firebase/app';
import {
  getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut as fbSignOut,
} from 'firebase/auth';
import {
  getFirestore, doc, getDoc, onSnapshot, runTransaction, collection, query, orderBy, limit,
  addDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore';
import { computeSwap, newDucks, pickLeastUsedColor, randomCode, SwapError } from './logic.js';

export function createFirebaseBackend(config) {
  const app = initializeApp(config);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  async function ensureUser(u) {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) return;
    await runTransaction(db, async (tx) => {
      const again = await tx.get(ref);
      if (again.exists()) return;
      const metaRef = doc(db, 'meta', 'colors');
      const meta = await tx.get(metaRef);
      const counts = meta.exists() ? meta.data().counts : Array(10).fill(0);
      let code;
      for (let i = 0; i < 6; i++) {
        const c = randomCode();
        if (!(await tx.get(doc(db, 'codes', c))).exists()) { code = c; break; }
      }
      if (!code) throw new Error('נסו שוב');
      const homeColor = pickLeastUsedColor(counts);
      const next = [...counts]; next[homeColor] = (next[homeColor] || 0) + 1;
      tx.set(metaRef, { counts: next });
      tx.set(doc(db, 'codes', code), { uid: u.uid });
      tx.set(ref, {
        uid: u.uid,
        name: u.displayName || 'חבר/ת קהילה',
        photo: u.photoURL || '',
        homeColor,
        ducks: newDucks(homeColor),
        swaps: 0,
        partners: [],
        code,
        completedAt: null,
        lastSwap: null,
        createdAt: Date.now(),
      });
    });
  }

  return {
    mode: 'firebase',
    onAuth(cb) {
      return onAuthStateChanged(auth, async (u) => {
        if (!u) return cb(null);
        try { await ensureUser(u); } catch (e) { console.error(e); }
        cb({ uid: u.uid, name: u.displayName, photo: u.photoURL });
      });
    },
    async signIn() {
      try {
        await signInWithPopup(auth, provider);
      } catch (e) {
        if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) {
          await signInWithRedirect(auth, provider);
        } else if (e.code !== 'auth/popup-closed-by-user' && e.code !== 'auth/cancelled-popup-request') throw e;
      }
    },
    signOut: () => fbSignOut(auth),
    watchMe(uid, cb) {
      return onSnapshot(doc(db, 'users', uid), (s) => s.exists() && cb(s.data()));
    },
    watchPlayers(cb) {
      return onSnapshot(query(collection(db, 'users'), limit(1000)), (qs) => cb(qs.docs.map((d) => d.data())));
    },
    async swapWith(code) {
      const me = auth.currentUser;
      if (!me) throw new SwapError('צריך להתחבר קודם');
      const codeSnap = await getDoc(doc(db, 'codes', code));
      if (!codeSnap.exists()) throw new SwapError('הקוד לא נמצא – בדקו שוב');
      const otherUid = codeSnap.data().uid;
      return runTransaction(db, async (tx) => {
        const meRef = doc(db, 'users', me.uid);
        const themRef = doc(db, 'users', otherUid);
        const [a, b] = [await tx.get(meRef), await tx.get(themRef)];
        const A = a.data(), B = b.data();
        const res = computeSwap(A, B);
        const swapRef = doc(collection(db, 'swaps'));
        tx.update(meRef, {
          ...res.me,
          lastSwap: { id: swapRef.id, withUid: B.uid, withName: B.name, withPhoto: B.photo || '', gave: res.meGave, got: res.meGot, at: res.at },
        });
        tx.update(themRef, {
          ...res.them,
          lastSwap: { id: swapRef.id, withUid: A.uid, withName: A.name, withPhoto: A.photo || '', gave: res.meGot, got: res.meGave, at: res.at },
        });
        tx.set(swapRef, { a: A.uid, b: B.uid, aGave: res.meGave, bGave: res.meGot, at: res.at });
        return res;
      });
    },
    watchQuacks(cb) {
      const q = query(collection(db, 'quacks'), orderBy('createdAt', 'desc'), limit(80));
      return onSnapshot(q, (qs) => cb(qs.docs.map((d) => ({ id: d.id, ...d.data(), at: d.data().createdAt?.toMillis?.() || Date.now() }))));
    },
    async postQuack(me, { text, want }) {
      await addDoc(collection(db, 'quacks'), {
        uid: me.uid, name: me.name, photo: me.photo || '', homeColor: me.homeColor,
        text: text.slice(0, 140), want: want ?? null, createdAt: serverTimestamp(),
      });
    },
    deleteQuack: (id) => deleteDoc(doc(db, 'quacks', id)),
  };
}
