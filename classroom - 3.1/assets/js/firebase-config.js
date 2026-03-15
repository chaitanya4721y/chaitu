import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs, 
    getDoc, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc, 
    setDoc, 
    query, 
    where, 
    orderBy, 
    limit, 
    startAfter, 
    Timestamp 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { 
    getAuth, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged, 
    updateProfile 
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCxU1AuqvaYzhIxfrrM6G7C-SUbI-LMzeQ",
  authDomain: "clone-fc267.firebaseapp.com",
  projectId: "clone-fc267",
  storageBucket: "clone-fc267.firebasestorage.app",
  messagingSenderId: "534034037428",
  appId: "1:534034037428:web:91dfc3088f593d912a75e1",
  measurementId: "G-0245L649PP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

console.log("Firebase Initialized");

// Expose to window for compatibility with existing non-module scripts
window.firebaseApp = app;
window.db = db;
window.auth = auth;

// Expose Firestore functions
window.Firestore = {
    collection,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    setDoc,
    query,
    where,
    orderBy,
    limit,
    startAfter,
    Timestamp
};

// Expose Auth functions
window.FirebaseAuth = {
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
};
