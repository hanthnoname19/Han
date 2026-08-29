import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { onSnapshot } from 'firebase/firestore'
import {
  getTasksRef,
  addTask as addTaskService,
  updateTask as updateTaskService,
  deleteTask as deleteTaskService,
  completeTask as completeTaskService,
} from '@/services/tasks.service'
import type { Task, TaskPriority, TaskStatus } from '@/types/task'

const LOCAL_TASKS_KEY = 'productivity_local_tasks'

const DEFAULT_TASKS: Task[] = [
  { id: '1', title: 'Завершить проектирование дашборда', priority: 'high', status: 'done', order: 0, createdAt: null as any },
  { id: '2', title: 'Настроить трекер привычек и целей', priority: 'high', status: 'in_progress', order: 1, createdAt: null as any },
  { id: '3', title: 'Провести ревизию недельных планов', priority: 'medium', status: 'todo', order: 2, createdAt: null as any },
  { id: '4', title: 'Прочитать 1 главу профильной литературы', priority: 'low', status: 'todo', order: 3, createdAt: null as any },
]

export const useTasksStore = defineStore('tasks', () => {
  const tasks = ref<Task[]>(loadLocalTasks())
  const loading = ref(false)
  const filter = ref<{ priority: TaskPriority | 'all'; status: TaskStatus | 'all' }>({
    priority: 'all',
    status: 'all',
  })
  let unsubscribe: (() => void) | null = null
  let currentUserId: string | null = null

  function loadLocalTasks(): Task[] {
    try {
      const saved = localStorage.getItem(LOCAL_TASKS_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return DEFAULT_TASKS
  }

  function saveLocalTasks(items: Task[]) {
    try {
      localStorage.setItem(LOCAL_TASKS_KEY, JSON.stringify(items))
    } catch {}
  }

  const loadTasks = (userId: string) => {
    loading.value = true
    currentUserId = userId

    if (unsubscribe) {
      unsubscribe()
    }

    try {
      unsubscribe = onSnapshot(getTasksRef(userId), (snapshot) => {
        const loaded = snapshot.docs
          .map((doc) => ({ id: doc.id, ...doc.data() }) as Task)
          .sort((a, b) => (a.order || 0) - (b.order || 0))
        if (loaded.length > 0) {
          tasks.value = loaded
          saveLocalTasks(loaded)
        }
        loading.value = false
      }, () => {
        loading.value = false
      })
    } catch {
      loading.value = false
    }
  }

  const addTask = async (task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: 't_' + Date.now(),
      createdAt: null as any,
    }
    tasks.value.push(newTask)
    saveLocalTasks(tasks.value)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await addTaskService(currentUserId, task)
      } catch {}
    }
  }

  const updateTask = async (taskId: string, data: Partial<Task>) => {
    const idx = tasks.value.findIndex((t) => t.id === taskId)
    if (idx !== -1) {
      tasks.value[idx] = { ...tasks.value[idx], ...data }
      saveLocalTasks(tasks.value)
    }
    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await updateTaskService(currentUserId, taskId, data)
      } catch {}
    }
  }

  const deleteTask = async (taskId: string) => {
    tasks.value = tasks.value.filter((t) => t.id !== taskId)
    saveLocalTasks(tasks.value)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await deleteTaskService(currentUserId, taskId)
      } catch {}
    }
  }

  const completeTask = async (taskId: string) => {
    await updateTask(taskId, { status: 'done' })
    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await completeTaskService(currentUserId, taskId)
      } catch {}
    }
  }

  const reorderTasks = async (newOrder: Task[]) => {
    tasks.value = newOrder
    saveLocalTasks(newOrder)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        for (let i = 0; i < newOrder.length; i++) {
          await updateTaskService(currentUserId, newOrder[i].id, { order: i })
        }
      } catch {}
    }
  }

  const filteredTasks = computed(() => {
    return tasks.value.filter((task) => {
      const priorityMatch =
        filter.value.priority === 'all' || task.priority === filter.value.priority
      const statusMatch = filter.value.status === 'all' || task.status === filter.value.status
      return priorityMatch && statusMatch
    })
  })

  const pendingCount = computed(
    () => tasks.value.filter((t) => t.status === 'todo' || t.status === 'in_progress').length
  )
  const completedTodayCount = computed(() => {
    return tasks.value.filter((t) => t.status === 'done').length
  })
  const highPriorityCount = computed(
    () => tasks.value.filter((t) => t.status !== 'done' && t.priority === 'high').length
  )

  return {
    tasks,
    loading,
    filter,
    loadTasks,
    addTask,
    updateTask,
    deleteTask,
    completeTask,
    reorderTasks,
    filteredTasks,
    pendingCount,
    completedTodayCount,
    highPriorityCount,
  }
})
