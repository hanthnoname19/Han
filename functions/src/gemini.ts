import { GoogleGenAI } from '@google/genai'
import { onCall, HttpsError } from 'firebase-functions/v2/https'

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'Gemini API key is not configured')
  }
  return new GoogleGenAI({ apiKey })
}

export const getProductivityAdvice = onCall(
  {
    cors: true,
    maxInstances: 10,
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'User must be authenticated')
    }

    const { habitsCompleted, habitsTotal, tasksPending, tasksHighPriority, currentStreak } =
      request.data as {
        habitsCompleted: number
        habitsTotal: number
        tasksPending: number
        tasksHighPriority: number
        currentStreak: number
      }

    const prompt = `Ты — AI-ассистент по продуктивности. Проанализируй данные пользователя и дай 3-5 конкретных, практических рекомендаций по повышению продуктивности на русском языке.

Данные пользователя на сегодня:
- Привычки выполнено: ${habitsCompleted} из ${habitsTotal}
- Текущая серия (streak): ${currentStreak} дней подряд
- Задач в очереди: ${tasksPending}
- Из них с высоким приоритетом: ${tasksHighPriority}

Правила ответа:
1. Будь конкретным и практичным, избегай общих фраз
2. Учитывай текущий прогресс пользователя
3. Если прогресс хороший — похвали и предложи как поддержать темп
4. Если прогресс низкий — мотивируй мягко, без давления
5. Используй эмодзи для структурирования
6. Ответ должен быть компактным (до 500 символов)
7. Не используй markdown заголовки, только простой текст с эмодзи`

    try {
      const ai = getAI()
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      })

      const text = response.text || 'Не удалось получить рекомендации. Попробуйте позже.'
      return { result: text }
    } catch (error: any) {
      console.error('Gemini API error:', error)
      throw new HttpsError('internal', 'Failed to generate recommendations')
    }
  }
)
