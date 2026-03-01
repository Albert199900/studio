'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * MUHIMU: Nakili taarifa hizi kutoka kwenye Firebase Console yako:
 * Project Settings > General > Your apps > Firebase SDK snippet > Config
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "WEKA_API_KEY_HALISI_HAPA",
  authDomain: "WEKA_AUTH_DOMAIN_HALISI_HAPA",
  projectId: "WEKA_PROJECT_ID_HALISI_HAPA",
  storageBucket: "WEKA_STORAGE_BUCKET_HALISI_HAPA",
  messagingSenderId: "WEKA_SENDER_ID_HALISI_HAPA",
  appId: "WEKA_APP_ID_HALISI_HAPA"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
