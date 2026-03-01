'use client';

import React, { useMemo, ReactNode } from 'react';
import { getFirebaseApp } from './config';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { FirebaseProvider } from './provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export const FirebaseClientProvider = ({ children }: { children: ReactNode }) => {
  const { app, firestore, auth } = useMemo(() => {
    const appInstance = getFirebaseApp();
    
    let firestoreInstance;
    try {
      // Tunatumia getFirestore kwanza kuona kama tayari imeshaanzishwa
      firestoreInstance = getFirestore(appInstance);
    } catch (e) {
      // Ikiwa haijaanzishwa, tunaianzisha na caching kwa ajili ya kasi (Offline-first)
      firestoreInstance = initializeFirestore(appInstance, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    }

    const authInstance = getAuth(appInstance);
    return { app: appInstance, firestore: firestoreInstance, auth: authInstance };
  }, []);

  return (
    <FirebaseProvider app={app} firestore={firestore} auth={auth}>
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
};
