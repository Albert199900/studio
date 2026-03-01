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
    const app = getFirebaseApp();
    
    // Tunapata instance za huduma
    let firestoreInstance;
    try {
      // Tunajaribu kuanzisha na offline persistence kwa ajili ya kasi
      firestoreInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch (e) {
      // Ikiwa tayari imeshaanzishwa (k.m. wakati wa hot reload), tunaitumia iliyopo
      firestoreInstance = getFirestore(app);
    }

    const authInstance = getAuth(app);
    return { app, firestore: firestoreInstance, auth: authInstance };
  }, []);

  return (
    <FirebaseProvider app={app} firestore={firestore} auth={auth}>
      <FirebaseErrorListener />
      {children}
    </FirebaseProvider>
  );
};
