import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getFunctions } from 'firebase/functions'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDemoDummyApiKeyForHosting1234567',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'hhan-8bbbf.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'hhan-8bbbf',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'hhan-8bbbf.appspot.com',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '676650354301',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:676650354301:web:hhan8bbbfapp',
}

export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp()
export const auth = getAuth(app)
export const db = getFirestore(app)
export const googleProvider = new GoogleAuthProvider()
export const functions = getFunctions(app)
export const isConfigured = !!import.meta.env.VITE_FIREBASE_API_KEY
