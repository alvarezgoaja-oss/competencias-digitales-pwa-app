// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Tus credenciales de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyB99_5x0WIIfjIK5bYOOL5E0k2ilHCXEKU",
  authDomain: "competencias-digitales-2026.firebaseapp.com",
  projectId: "competencias-digitales-2026",
  storageBucket: "competencias-digitales-2026.firebasestorage.app",
  messagingSenderId: "1014830193364",
  appId: "1:1014830193364:web:c84f099000a892f017b941"
};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Exportar los servicios que vamos a usar
export const auth = getAuth(app);
export const db = getFirestore(app);