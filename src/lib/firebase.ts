import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBeWZDuZjyZqw0lDTrn0PZRHHu-mw_johA",
  authDomain: "webtrex-ai-e781c.firebaseapp.com",
  projectId: "webtrex-ai-e781c",
  storageBucket: "webtrex-ai-e781c.firebasestorage.app",
  messagingSenderId: "264224363354",
  appId: "1:264224363354:web:12a7d2fede610925565963"
};

// Initialize Firebase (prevent re-initialization in dev mode)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export default app;
