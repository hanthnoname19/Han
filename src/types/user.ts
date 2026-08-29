import type { Timestamp } from 'firebase/firestore'

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  createdAt: Timestamp
  settings: {
    quotesEnabled: boolean
    aiRecommendationsEnabled: boolean
  }
}

export interface Quote {
  id: string
  text: string
  author: string
  category: string
}
