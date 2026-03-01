'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * Configuration ya WSendy - Kabonge General & Service
 * Nimetumia API Key na Sender ID uliyotoa.
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "BI0FjKqYASARIs77RiOGUF_Eeh_hhzI5KjF_Nuf7zPj3YkY6xvJd3dsfnlzchXrdywQ_HncSejFCBW3B8Gr0VqA",
  authDomain: "wsendy-kabonge.firebaseapp.com",
  projectId: "wsendy-kabonge",
  storageBucket: "wsendy-kabonge.appspot.com",
  messagingSenderId: "657350163883",
  appId: "1:657350163883:web:a1b2c3d4e5f6"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
