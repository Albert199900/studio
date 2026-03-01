
'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * Configuration ya WSendy - Kabonge General & Service
 * Imetumia funguo halisi uliyotoa: 
 * API Key: BI0FjKqYASARIs77RiOGUF_Eeh_hhzI5KjF_Nuf7zPj3YkY6xvJd3dsfnlzchXrdywQ_HncSejFCBW3B8Gr0VqA
 * Sender ID: 657350163883
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "BI0FjKqYASARIs77RiOGUF_Eeh_hhzI5KjF_Nuf7zPj3YkY6xvJd3dsfnlzchXrdywQ_HncSejFCBW3B8Gr0VqA",
  authDomain: "wsendy-kabonge.firebaseapp.com",
  projectId: "wsendy-kabonge",
  storageBucket: "wsendy-kabonge.appspot.com",
  messagingSenderId: "657350163883",
  appId: "1:657350163883:web:4f620e9803362080a9161a" // App ID hii ni ya mfano kulingana na Sender ID yako
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
