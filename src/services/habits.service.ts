import {
  collection,
  query,
  where,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  getDocs,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '@/config/firebase'
import type { Habit, HabitLog } from '@/types/habit'

export const getHabitsRef = (userId: string) => {
  return query(
    collection(db, `users/${userId}/habits`),
    orderBy('order', 'asc')
  )
}

export const getHabitLogsRef = (userId: string, date: string) => {
  return query(
    collection(db, `users/${userId}/habitLogs`),
    where('date', '==', date)
  )
}

export const addHabit = (userId: string, habit: Omit<Habit, 'id' | 'createdAt'>) => {
  return addDoc(collection(db, `users/${userId}/habits`), {
    ...habit,
    createdAt: serverTimestamp()
  })
}

export const updateHabit = (userId: string, habitId: string, data: Partial<Habit>) => {
  return updateDoc(doc(db, `users/${userId}/habits/${habitId}`), data)
}

export const deleteHabit = (userId: string, habitId: string) => {
  return deleteDoc(doc(db, `users/${userId}/habits/${habitId}`))
}

export const toggleHabitLog = async (
  userId: string,
  habitId: string,
  date: string,
  completed: boolean
) => {
  const logId = `${habitId}_${date}`
  const logRef = doc(db, `users/${userId}/habitLogs/${logId}`)
  
  if (completed) {
    await setDoc(logRef, {
      habitId,
      date,
      completed,
      completedAt: serverTimestamp()
    })
  } else {
    await deleteDoc(logRef)
  }
}

export const getStreakForHabit = async (userId: string, habitId: string): Promise<number> => {
  const today = new Date()
  const thirtyDaysAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  
  const q = query(
    collection(db, `users/${userId}/habitLogs`),
    where('habitId', '==', habitId),
    where('date', '>=', thirtyDaysAgo.toISOString().split('T')[0]),
    orderBy('date', 'desc')
  )
  
  const snapshot = await getDocs(q)
  if (snapshot.empty) return 0
  
  let streak = 0
  let currentDate = new Date()
  
  const logs = snapshot.docs.map(doc => doc.data() as HabitLog)
  const logDates = new Set(logs.filter(l => l.completed).map(l => l.date))
  
  for (let i = 0; i < 30; i++) {
    const d = new Date()
    d.setDate(currentDate.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    
    if (logDates.has(dateStr)) {
      streak++
    } else if (i > 0) {
      break
    }
  }
  
  return streak
}
