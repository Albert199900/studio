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
import { FirebaseApp, getApp, getApps } from 'firebase/app';

export const FirebaseClientProvider = ({ children }: { children: ReactNode }) => {
  const { app, firestore, auth } = useMemo(() => {
    const appInstance = getFirebaseApp();
    
    let firestoreInstance: Firestore;
    try {
      // Tunakagua kama tayari imeshaanzishwa ili kuzuia hitilafu ya "already initialized"
      firestoreInstance = getFirestore(appInstance);
    } catch (e) {
      // Ikiwa haijaanzishwa, tunaianzisha hapa na caching ya offline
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
