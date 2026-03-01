
'use client';

import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';

/**
 * MUHIMU: Ikiwa unapata 'auth/api-key-not-valid', tafadhali hakikisha apiKey yako
 * inaanza na herufi 'AIza'. Ile uliyotuma 'BI0Fj...' inaonekana siyo 'Web API Key'.
 * Unaipata kwenye Firebase Console -> Project Settings -> General.
 */
const firebaseConfig: FirebaseOptions = {
  apiKey: "BI0FjKqYASARIs77RiOGUF_Eeh_hhzI5KjF_Nuf7zPj3YkY6xvJd3dsfnlzchXrdywQ_HncSejFCBW3B8Gr0VqA".trim(),
  authDomain: "wsendy-kabonge.firebaseapp.com",
  projectId: "wsendy-kabonge",
  storageBucket: "wsendy-kabonge.appspot.com",
  messagingSenderId: "657350163883",
  appId: "1:657350163883:web:4f620e9803362080a9161a"
};

export const getFirebaseApp = () => {
  if (getApps().length === 0) {
    return initializeApp(firebaseConfig);
  }
  return getApp();
};
