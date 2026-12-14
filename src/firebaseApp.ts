import { getApp, getApps, initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: 'AIzaSyAsqR7HKSgrUZF9eyoMwneCYGb7ENXswIw',
  authDomain: 'moldarium3d-web.firebaseapp.com',
  projectId: 'moldarium3d-web',
  storageBucket: 'moldarium3d-web.firebasestorage.app',
  messagingSenderId: '986623714601',
  appId: '1:986623714601:web:e322ec3b47e31b563a0338',
  measurementId: 'G-1R6CYCFLJP',
};

export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
