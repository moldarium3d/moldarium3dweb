// npm install firebase
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAsqR7HKSgrUZF9eyoMwneCYGb7ENXswIw",
  authDomain: "moldarium3d-web.firebaseapp.com",
  projectId: "moldarium3d-web",
  storageBucket: "moldarium3d-web.firebasestorage.app",
  messagingSenderId: "986623714601",
  appId: "1:986623714601:web:e322ec3b47e31b563a0338",
  measurementId: "G-1R6CYCFLJP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

//npm install -g firebase-tools