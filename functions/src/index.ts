import * as admin from 'firebase-admin'

admin.initializeApp()

export { getProductivityAdvice } from './gemini'
