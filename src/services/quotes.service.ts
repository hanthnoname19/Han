import { collection, getDocs, writeBatch, doc } from 'firebase/firestore'
import { db } from '@/config/firebase'
import type { Quote } from '@/types/user'

const DEFAULT_QUOTES: Quote[] = [
  { id: '1', text: 'Сделай шаг, и дорога появится сама собой.', author: 'Стив Джобс', category: 'success' },
  { id: '2', text: 'Тот, кто хочет видеть результаты своего труда немедленно, должен идти в сапожники.', author: 'Альберт Эйнштейн', category: 'productivity' },
  { id: '3', text: 'Не важно, как медленно вы идете, главное — не останавливаться.', author: 'Конфуций', category: 'discipline' },
  { id: '4', text: 'Сильные люди всегда просты.', author: 'Лев Толстой', category: 'wisdom' },
  { id: '5', text: 'Секрет продвижения вперед в том, чтобы начать.', author: 'Марк Твен', category: 'productivity' },
  { id: '6', text: 'Успех — это способность шагать от одной неудачи к другой, не теряя энтузиазма.', author: 'Уинстон Черчилль', category: 'success' },
  { id: '7', text: 'Будьте изменением, которое вы хотите видеть в мире.', author: 'Махатма Ганди', category: 'wisdom' },
  { id: '8', text: 'Дисциплина — это решение делать то, чего не хочется делать, чтобы достичь того, чего очень хочется достичь.', author: 'Джон Максвелл', category: 'discipline' },
  { id: '9', text: 'Если вы хотите иметь то, что никогда не имели, вам придется делать то, что никогда не делали.', author: 'Коко Шанель', category: 'motivation' },
  { id: '10', text: 'Я думаю, что это возможно для обычных людей — выбрать быть необыкновенными.', author: 'Илон Маск', category: 'motivation' },
]

export const getRandomQuote = async (): Promise<Quote> => {
  try {
    const quotesRef = collection(db, 'quotes')
    const snapshot = await getDocs(quotesRef)

    if (!snapshot.empty) {
      const quotes = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Quote)
      const randomIndex = Math.floor(Math.random() * quotes.length)
      return quotes[randomIndex]
    }
  } catch (e) {
    // Fallback on network or Firestore error
  }

  const randomIndex = Math.floor(Math.random() * DEFAULT_QUOTES.length)
  return DEFAULT_QUOTES[randomIndex]
}

export const seedQuotes = async () => {
  try {
    const quotesRef = collection(db, 'quotes')
    const snapshot = await getDocs(quotesRef)
    if (!snapshot.empty) return

    const batch = writeBatch(db)
    DEFAULT_QUOTES.forEach((q) => {
      const docRef = doc(quotesRef)
      batch.set(docRef, { text: q.text, author: q.author, category: q.category })
    })
    await batch.commit()
  } catch {}
}
