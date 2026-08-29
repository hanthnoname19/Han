import { ref, computed, onMounted, onUnmounted } from 'vue'
import { format } from 'date-fns'
import { ru } from 'date-fns/locale'

export function useCurrentTime() {
  const currentTime = ref(new Date())
  let intervalId: number | undefined

  const updateTime = () => {
    currentTime.value = new Date()
  }

  onMounted(() => {
    updateTime()
    intervalId = window.setInterval(updateTime, 1000)
  })

  onUnmounted(() => {
    if (intervalId) {
      clearInterval(intervalId)
    }
  })

  const formattedTime = computed(() => {
    return format(currentTime.value, 'HH:mm:ss')
  })

  const formattedDate = computed(() => {
    return format(currentTime.value, 'EEEE, d MMMM yyyy', { locale: ru })
  })

  const greeting = computed(() => {
    const hour = currentTime.value.getHours()
    if (hour >= 5 && hour < 12) return 'Доброе утро'
    if (hour >= 12 && hour < 18) return 'Добрый день'
    if (hour >= 18 && hour < 23) return 'Добрый вечер'
    return 'Доброй ночи'
  })

  return {
    currentTime,
    formattedTime,
    formattedDate,
    greeting
  }
}
