import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "firebase/auth";

import { doc, setDoc } from "firebase/firestore";

import { auth, firestore } from "./firebase";

export const signupUser = async (fullName, email, password) => {

  // Create authentication account
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  const user = userCredential.user;

  // Save user information in Firestore
  await setDoc(doc(firestore, "users", user.uid), {
    fullName: fullName,
    email: email,
    uid: user.uid,
    createdAt: new Date()
  });

  return user;
};

export const loginUser = async (email, password) => {

  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
};