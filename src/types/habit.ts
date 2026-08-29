import type { Timestamp } from 'firebase/firestore'

export interface Habit {
  id: string
  name: string
  icon: string
  color: string
  frequency: 'daily' | 'weekly'
  createdAt: Timestamp
  order: number
}

export interface HabitLog {
  id: string
  habitId: string
  date: string // YYYY-MM-DD
  completed: boolean
  completedAt?: Timestamp
}

export interface HabitWithStatus extends Habit {
  completedToday: boolean
  streak: number
}
