import {
  signInWithEmailAndPassword,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User,
  type NextOrObserver,
} from 'firebase/auth'
import { setDoc, doc, serverTimestamp } from 'firebase/firestore'
import { auth, googleProvider, db } from '@/config/firebase'

export const authService = {
  loginWithEmail(email: string, password: string) {
    return signInWithEmailAndPassword(auth, email, password)
  },

  loginWithGoogle() {
    return signInWithPopup(auth, googleProvider)
  },

  registerWithEmail(email: string, password: string) {
    return createUserWithEmailAndPassword(auth, email, password)
  },

  logout() {
    return signOut(auth)
  },

  onAuthStateChanged(callback: NextOrObserver<User | null>) {
    return firebaseOnAuthStateChanged(auth, callback)
  },

  async createUserProfile(user: User, displayName?: string) {
    const userRef = doc(db, 'users', user.uid)
    return setDoc(userRef, {
      uid: user.uid,
      email: user.email,
      displayName: displayName || user.displayName || '',
      photoURL: user.photoURL || '',
      createdAt: serverTimestamp(),
      settings: {
        quotesEnabled: true,
        aiRecommendationsEnabled: true,
      },
    })
  },
}
