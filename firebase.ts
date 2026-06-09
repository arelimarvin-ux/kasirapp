import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAfwcrOU8qMzjfMJYSnpb1XVe8WeClaX_c",
  authDomain: "kasirapp-d5f3f.firebaseapp.com",
  projectId: "kasirapp-d5f3f",
  storageBucket: "kasirapp-d5f3f.firebasestorage.app",
  messagingSenderId: "416559626895",
  appId: "1:416559626895:web:c12241d9f843b8de788efa",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);

export default app;