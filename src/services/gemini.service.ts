import { httpsCallable } from 'firebase/functions'
import { functions } from '@/config/firebase'

interface ProductivityContext {
  habitsCompleted: number
  habitsTotal: number
  tasksPending: number
  tasksHighPriority: number
  currentStreak: number
}

export const getProductivityAdvice = async (context: ProductivityContext): Promise<string> => {
  try {
    const getAdvice = httpsCallable<ProductivityContext, { advice: string }>(
      functions,
      'getProductivityAdvice'
    )
    const result = await getAdvice(context)
    return result.data.advice
  } catch (error) {
    console.error('Error getting AI advice:', error)
    return 'Сегодня отличный день для достижения новых целей! Сосредоточьтесь на самых важных задачах и не забывайте делать перерывы.'
  }
}
