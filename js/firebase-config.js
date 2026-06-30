/* ==========================================================
   CARNET DE BORD I&D — firebase-config.js
   Chargé via <script> classique (SDK compat v8/v10)
   ⚠️ Ne jamais utiliser type="module" dans ce projet
========================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyB-pSG7i9daErRIn1WXFksykqo8s0yui7U",
  authDomain: "carnet-de-bord-45c75.firebaseapp.com",
  databaseURL: "https://carnet-de-bord-45c75-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "carnet-de-bord-45c75",
  storageBucket: "carnet-de-bord-45c75.firebasestorage.app",
  messagingSenderId: "503945306551",
  appId: "1:503945306551:web:d8af771d9b753892624832"
};

firebase.initializeApp(firebaseConfig);
const db      = firebase.database();
const storage = firebase.storage();

/* Constantes partagées */
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 Mo
const ADMIN_PIN     = "0409";

const TABLES = [
  { id: "maurice",            label: "Île Maurice" },
  { id: "tahiti",              label: "Tahiti" },
  { id: "martinique",          label: "Martinique" },
  { id: "guadeloupe",          label: "Guadeloupe" },
  { id: "seychelles",          label: "Seychelles" },
  { id: "reunion",             label: "La Réunion" },
  { id: "nouvellecaledonie",   label: "Nouvelle-Calédonie" },
  { id: "saintelucie",         label: "Sainte-Lucie" },
  { id: "mayotte",             label: "Mayotte" }
];
