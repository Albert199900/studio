'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * Maelezo ya Configuration ya WSendy (Kabonge General & Service)
 * Kumbuka: Hapa nimeweka API Key uliyotoa. 
 * Hakikisha ProjectID na mengine yanalingana na mradi wako kwenye Firebase Console.
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "BI0FjKqYASARIs77RiOGUF_Eeh_hhzI5KjF_Nuf7zPj3YkY6xvJd3dsfnlzchXrdywQ_HncSejFCBW3B8Gr0VqA",
  authDomain: "wsendy-kabonge.firebaseapp.com",
  projectId: "wsendy-kabonge",
  storageBucket: "wsendy-kabonge.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcdef123456"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
