import {
  collection,
  query,
  orderBy,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  where,
  getDocs
} from 'firebase/firestore'
import { db } from '@/config/firebase'
import type { Task } from '@/types/task'

export const getTasksRef = (userId: string) => {
  return query(
    collection(db, `users/${userId}/tasks`),
    orderBy('order', 'asc')
  )
}

export const addTask = (userId: string, task: Omit<Task, 'id' | 'createdAt'>) => {
  return addDoc(collection(db, `users/${userId}/tasks`), {
    ...task,
    createdAt: serverTimestamp()
  })
}

export const updateTask = (userId: string, taskId: string, data: Partial<Task>) => {
  return updateDoc(doc(db, `users/${userId}/tasks/${taskId}`), data)
}

export const deleteTask = (userId: string, taskId: string) => {
  return deleteDoc(doc(db, `users/${userId}/tasks/${taskId}`))
}

export const completeTask = (userId: string, taskId: string) => {
  return updateDoc(doc(db, `users/${userId}/tasks/${taskId}`), {
    status: 'done',
    completedAt: serverTimestamp()
  })
}

export const getCompletedTasksForPeriod = async (
  userId: string,
  startDate: Date,
  endDate: Date
) => {
  const q = query(
    collection(db, `users/${userId}/tasks`),
    where('status', '==', 'done'),
    where('completedAt', '>=', startDate),
    where('completedAt', '<=', endDate)
  )
  const snapshot = await getDocs(q)
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Task))
}
