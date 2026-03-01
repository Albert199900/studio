'use client';

import React, { useMemo, ReactNode } from 'react';
import { getFirebaseApp } from './config';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  Firestore
} from 'firebase/firestore';
import { getAuth, Auth } from 'firebase/auth';
import { FirebaseProvider } from './provider';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export const FirebaseClientProvider = ({ children }: { children: ReactNode }) => {
  const { app, firestore, auth } = useMemo(() => {
    const appInstance = getFirebaseApp();
    
    let firestoreInstance: Firestore;
    try {
      // Tunajaribu kuianzisha Firestore na persistence kwa ajili ya kasi (Offline-first)
      firestoreInstance = initializeFirestore(appInstance, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch (e) {
      // Ikiwa tayari imeshaanzishwa (k.m. wakati wa hot reload), tunaitumia iliyopo
      firestoreInstance = getFirestore(appInstance);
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
