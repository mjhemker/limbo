import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCvX5dm9fbKvO-IsMY93HkQUyPLtIlZcP4",
  authDomain: "limbo-e8bd1.firebaseapp.com",
  projectId: "limbo-e8bd1",
  storageBucket: "limbo-e8bd1.firebasestorage.app",
  messagingSenderId: "209675909688",
  appId: "1:209675909688:web:00694f3741e993ccc2c4cd",
  measurementId: "G-D7Z6B3QG8R"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Note: Analytics removed to prevent initialization issues
// Can be added back later if needed
