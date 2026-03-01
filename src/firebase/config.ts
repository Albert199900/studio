'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * MUHIMU: Badilisha thamani hizi hapa chini na zile unazopata 
 * kutoka kwenye Firebase Console yako (Project Settings).
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "WEKA_API_KEY_YAKO_HAPA",
  authDomain: "WEKA_AUTH_DOMAIN_YAKO_HAPA",
  projectId: "WEKA_PROJECT_ID_YAKO_HAPA",
  storageBucket: "WEKA_STORAGE_BUCKET_YAKO_HAPA",
  messagingSenderId: "WEKA_SENDER_ID_YAKO_HAPA",
  appId: "WEKA_APP_ID_YAKO_HAPA"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
