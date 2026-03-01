'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

// Firebase configuration object.
// Note: Studio will inject the actual values during deployment.
const firebaseConfig: FirebaseOptions = {
  apiKey: "placeholder-api-key",
  authDomain: "placeholder-auth-domain",
  projectId: "placeholder-project-id",
  storageBucket: "placeholder-storage-bucket",
  messagingSenderId: "placeholder-sender-id",
  appId: "placeholder-app-id"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
