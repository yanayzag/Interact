import { createFirebaseBackend } from './firebase.js';
import { createDemoBackend } from './demo.js';

const env = import.meta.env;
const fbConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

// On the deployed site, Google sign-in runs through the site's own domain (/__/auth is proxied to
// Firebase by vercel.json). Phone browsers block the sign-in when it goes through a different domain.
const host = typeof location !== 'undefined' ? location.hostname : '';
if (fbConfig.authDomain && host && host !== 'localhost' && host !== '127.0.0.1' && !host.endsWith('.firebaseapp.com') && !host.endsWith('.web.app')) {
  fbConfig.authDomain = location.host;
}

export const backend = fbConfig.apiKey && fbConfig.projectId ? createFirebaseBackend(fbConfig) : createDemoBackend();
