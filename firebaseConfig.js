import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyABJA2BINho3_U1q7fYFuEqJaq0dywMPko",
  authDomain: "laserguardfinal.firebaseapp.com",
  databaseURL:
    "https://laserguardfinal-default-rtdb.europe-west1.firebasedatabase.app/",
  projectId: "laserguardfinal",
  storageBucket: "laserguardfinal.firebasestorage.app",
  messagingSenderId: "566159786403",
  appId: "1:566159786403:web:91b87cfb7792a84c5d1a16",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

/** @type {import('firebase/auth').Auth} */
let auth;

try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage),
  });
} catch (error) {
  auth = getAuth(app);
}

const database = getDatabase(app);
export { auth, database };

