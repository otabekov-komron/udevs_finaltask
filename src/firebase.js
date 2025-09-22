import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
const firebaseConfig = {
  apiKey: "AIzaSyDhoddAWEJLFL32xH8hUaOV3YJrkebKjVk",
  authDomain: "udevsblogging.firebaseapp.com",
  projectId: "udevsblogging",
  storageBucket: "udevsblogging.firebasestorage.app",
  messagingSenderId: "122220495634",
  appId: "1:122220495634:web:d095f55cbab6da2068a9cb"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, 'k1504');
export const storage = getStorage(app);