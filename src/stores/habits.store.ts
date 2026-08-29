import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { format } from 'date-fns'
import { onSnapshot } from 'firebase/firestore'
import {
  getHabitsRef,
  getHabitLogsRef,
  addHabit as addHabitService,
  updateHabit as updateHabitService,
  deleteHabit as deleteHabitService,
  toggleHabitLog,
  getStreakForHabit,
} from '@/services/habits.service'
import type { Habit, HabitWithStatus, HabitLog } from '@/types/habit'

const LOCAL_HABITS_KEY = 'productivity_local_habits'
const LOCAL_LOGS_KEY = 'productivity_local_habit_logs'

const DEFAULT_HABITS: HabitWithStatus[] = [
  { id: '1', name: 'Утренняя зарядка 15 мин', icon: '🏃', color: 'indigo', frequency: 'daily', order: 0, completedToday: true, streak: 5, createdAt: null as any },
  { id: '2', name: 'Выпить 2 литра воды', icon: '💧', color: 'blue', frequency: 'daily', order: 1, completedToday: true, streak: 12, createdAt: null as any },
  { id: '3', name: 'Чтение книги 30 мин', icon: '📚', color: 'purple', frequency: 'daily', order: 2, completedToday: false, streak: 3, createdAt: null as any },
  { id: '4', name: 'Медитация / Дыхание', icon: '🧘', color: 'green', frequency: 'daily', order: 3, completedToday: false, streak: 7, createdAt: null as any },
  { id: '5', name: 'Сон не позже 23:00', icon: '😴', color: 'orange', frequency: 'daily', order: 4, completedToday: false, streak: 2, createdAt: null as any },
]

export const useHabitsStore = defineStore('habits', () => {
  const habits = ref<HabitWithStatus[]>(loadLocalHabits())
  const loading = ref(false)
  let unsubHabits: (() => void) | null = null
  let unsubLogs: (() => void) | null = null
  let currentUserId: string | null = null

  function loadLocalHabits(): HabitWithStatus[] {
    try {
      const saved = localStorage.getItem(LOCAL_HABITS_KEY)
      if (saved) return JSON.parse(saved)
    } catch {}
    return DEFAULT_HABITS
  }

  function saveLocalHabits(items: HabitWithStatus[]) {
    try {
      localStorage.setItem(LOCAL_HABITS_KEY, JSON.stringify(items))
    } catch {}
  }

  const todayStr = () => format(new Date(), 'yyyy-MM-dd')

  const loadHabits = (userId: string) => {
    loading.value = true
    currentUserId = userId

    if (unsubHabits) unsubHabits()
    if (unsubLogs) unsubLogs()

    let rawHabits: (Habit & { id: string })[] = []
    let rawLogs: HabitLog[] = []

    const mergeData = async () => {
      const merged: HabitWithStatus[] = []
      for (const habit of rawHabits) {
        const log = rawLogs.find((l) => l.habitId === habit.id)
        let streak = 0
        try {
          streak = await getStreakForHabit(userId, habit.id)
        } catch {
          streak = 1
        }
        merged.push({
          ...habit,
          completedToday: log?.completed ?? false,
          streak,
        })
      }
      if (merged.length > 0) {
        habits.value = merged
        saveLocalHabits(merged)
      }
      loading.value = false
    }

    try {
      unsubHabits = onSnapshot(getHabitsRef(userId), (snapshot) => {
        rawHabits = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as (Habit & { id: string })[]
        mergeData()
      }, () => {
        // Fallback to local if Firestore rules/network fails
        loading.value = false
      })

      unsubLogs = onSnapshot(getHabitLogsRef(userId, todayStr()), (snapshot) => {
        rawLogs = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as HabitLog[]
        mergeData()
      }, () => {
        loading.value = false
      })
    } catch {
      loading.value = false
    }
  }

  const addHabit = async (habit: Omit<Habit, 'id' | 'createdAt'>) => {
    const newHabit: HabitWithStatus = {
      ...habit,
      id: 'h_' + Date.now(),
      completedToday: false,
      streak: 0,
      createdAt: null as any,
    }
    habits.value.push(newHabit)
    saveLocalHabits(habits.value)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await addHabitService(currentUserId, habit)
      } catch {}
    }
  }

  const updateHabit = async (habitId: string, data: Partial<Habit>) => {
    const idx = habits.value.findIndex((h) => h.id === habitId)
    if (idx !== -1) {
      habits.value[idx] = { ...habits.value[idx], ...data }
      saveLocalHabits(habits.value)
    }
    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await updateHabitService(currentUserId, habitId, data)
      } catch {}
    }
  }

  const deleteHabit = async (habitId: string) => {
    habits.value = habits.value.filter((h) => h.id !== habitId)
    saveLocalHabits(habits.value)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await deleteHabitService(currentUserId, habitId)
      } catch {}
    }
  }

  const toggleHabit = async (habitId: string) => {
    const habit = habits.value.find((h) => h.id === habitId)
    if (!habit) return
    habit.completedToday = !habit.completedToday
    if (habit.completedToday) {
      habit.streak = (habit.streak || 0) + 1
    } else {
      habit.streak = Math.max(0, (habit.streak || 1) - 1)
    }
    saveLocalHabits(habits.value)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        await toggleHabitLog(currentUserId, habitId, todayStr(), habit.completedToday)
      } catch {}
    }
  }

  const reorderHabits = async (newOrder: HabitWithStatus[]) => {
    habits.value = newOrder
    saveLocalHabits(newOrder)

    if (currentUserId && !currentUserId.startsWith('demo_')) {
      try {
        for (let i = 0; i < newOrder.length; i++) {
          await updateHabitService(currentUserId, newOrder[i].id, { order: i })
        }
      } catch {}
    }
  }

  const completedCount = computed(() => habits.value.filter((h) => h.completedToday).length)
  const totalCount = computed(() => habits.value.length)
  const completionPercentage = computed(() =>
    totalCount.value > 0 ? Math.round((completedCount.value / totalCount.value) * 100) : 0
  )
  const todayStats = computed(() => ({
    completed: completedCount.value,
    total: totalCount.value,
    percentage: completionPercentage.value,
  }))

  const maxStreak = computed(() => {
    if (habits.value.length === 0) return 0
    return Math.max(...habits.value.map((h) => h.streak || 0))
  })

  return {
    habits,
    loading,
    loadHabits,
    addHabit,
    updateHabit,
    deleteHabit,
    toggleHabit,
    reorderHabits,
    completedCount,
    totalCount,
    completionPercentage,
    todayStats,
    maxStreak,
  }
})
