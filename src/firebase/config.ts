'use client';

import { initializeApp, getApps, type FirebaseOptions } from 'firebase/app';

// This configuration will be automatically populated or managed by Firebase Studio.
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
  return getApps()[0];
};
