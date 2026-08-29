<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getRandomQuote } from '@/services/quotes.service'
import { MessageSquareQuote, RefreshCw } from 'lucide-vue-next'
import type { Quote } from '@/types'

const quote = ref<Quote | null>(null)
const isLoading = ref(true)

const fetchQuote = async () => {
  isLoading.value = true
  try {
    const data = await getRandomQuote()
    quote.value = data
  } catch (error) {
    quote.value = {
      text: 'Успех — это способность шагать от одной неудачи к другой, не теряя энтузиазма.',
      author: 'Уинстон Черчилль',
      id: 'fallback',
      category: 'success'
    }
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchQuote()
})
</script>

<template>
  <div class="relative bg-zinc-900/50 rounded-2xl p-6 border border-white/10 overflow-hidden flex flex-col min-h-[160px]">
    <MessageSquareQuote class="absolute top-4 right-4 w-16 h-16 text-zinc-500 opacity-10 pointer-events-none" />
    
    <div class="flex-1 flex flex-col justify-center relative z-10">
      <div v-if="isLoading" class="animate-pulse flex flex-col gap-3">
        <div class="h-4 bg-zinc-800 rounded w-3/4"></div>
        <div class="h-4 bg-zinc-800 rounded w-5/6"></div>
        <div class="h-4 bg-zinc-800 rounded w-1/2"></div>
        <div class="h-3 bg-zinc-800 rounded w-1/3 mt-2"></div>
      </div>
      
      <div v-else class="flex flex-col h-full justify-between">
        <p class="text-lg italic text-zinc-200 leading-relaxed font-serif mb-4">
          «{{ quote?.text }}»
        </p>
        <div class="flex items-center justify-between mt-auto">
          <span class="text-sm text-zinc-400 font-medium">— {{ quote?.author }}</span>
          <button 
            @click="fetchQuote" 
            class="p-2 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title="Обновить цитату"
            :disabled="isLoading"
          >
            <RefreshCw class="w-4 h-4" :class="{'animate-spin': isLoading}" />
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
