import type { Timestamp } from 'firebase/firestore'

export type TaskPriority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'in_progress' | 'done'

export interface Task {
  id: string
  title: string
  description?: string
  priority: TaskPriority
  status: TaskStatus
  dueDate?: Timestamp
  createdAt: Timestamp
  completedAt?: Timestamp
  order: number
}
