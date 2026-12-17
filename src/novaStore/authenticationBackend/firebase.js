import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBnUFVOkftm3K_gTk95ms7a5iAHH52wJrQ",
    authDomain: "novastore-6861e.firebaseapp.com",
    projectId: "novastore-6861e",
    storageBucket: "novastore-6861e.firebasestorage.app",
    messagingSenderId: "975486741556",
    appId: "1:975486741556:web:fd3e1eb168d4a23d02ae61"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const firestore = getFirestore(app);

export default app;