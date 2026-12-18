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

export const backend = fbConfig.apiKey && fbConfig.projectId ? createFirebaseBackend(fbConfig) : createDemoBackend();
