<script setup lang="ts">
import { ref, computed } from 'vue'
import { useHabitsStore } from '@/stores/habits.store'
import { VueDraggable } from 'vue-draggable-plus'
import { Target, Plus, Check } from 'lucide-vue-next'
import type { Habit } from '@/types'

const habitsStore = useHabitsStore()

const showAddModal = ref(false)
const newHabit = ref({
  name: '',
  icon: '🏃',
  color: 'indigo',
  frequency: 'daily'
})

const emojis = ['🏃', '💪', '📚', '💧', '🧘', '😴', '🎯', '💊', '🍎', '✍️', '🎵', '🧹']
const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'purple', 'pink']

const habitsList = computed({
  get: () => habitsStore.habits,
  set: (val) => habitsStore.reorderHabits(val)
})

const completedCount = computed(() => habitsStore.habits.filter(h => h.completedToday).length)

const toggleHabit = (id: string) => {
  habitsStore.toggleHabit(id)
}

const saveHabit = () => {
  if (!newHabit.value.name.trim()) return
  habitsStore.addHabit({
    name: newHabit.value.name,
    icon: newHabit.value.icon,
    color: newHabit.value.color,
    frequency: newHabit.value.frequency as 'daily' | 'weekly',
    order: habitsStore.habits.length,
  })
  showAddModal.value = false
  newHabit.value = { name: '', icon: '🏃', color: 'indigo', frequency: 'daily' }
}

const colorMap: Record<string, string> = {
  red: 'bg-red-500',
  orange: 'bg-orange-500',
  yellow: 'bg-yellow-500',
  green: 'bg-green-500',
  blue: 'bg-blue-500',
  indigo: 'bg-indigo-500',
  purple: 'bg-purple-500',
  pink: 'bg-pink-500',
}
</script>

<template>
  <div class="bg-zinc-900/50 rounded-2xl p-6 border border-white/10 flex flex-col max-h-[500px]">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <Target class="w-5 h-5 text-indigo-500" />
        <h2 class="text-lg font-semibold text-white">Привычки</h2>
      </div>
      <div class="px-2.5 py-1 rounded-full bg-zinc-800 text-xs font-medium text-zinc-300">
        {{ completedCount }}/{{ habitsList.length }}
      </div>
    </div>

    <div v-if="habitsList.length === 0" class="flex-1 flex flex-col items-center justify-center text-center py-8">
      <div class="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-3">
        <Target class="w-8 h-8 text-zinc-500" />
      </div>
      <p class="text-zinc-400 text-sm mb-4">Добавьте свою первую привычку</p>
      <button @click="showAddModal = true" class="flex items-center gap-1 text-sm font-medium text-indigo-400 hover:text-indigo-300">
        <Plus class="w-4 h-4" /> Добавить
      </button>
    </div>

    <div v-else class="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-2">
      <VueDraggable v-model="habitsList" :animation="150" handle=".drag-handle" class="space-y-2">
        <div v-for="habit in habitsList" :key="habit.id" class="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/30 hover:bg-zinc-800/50 border border-transparent hover:border-white/5 transition-colors group">
          <div class="drag-handle cursor-grab active:cursor-grabbing text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/></svg>
          </div>
          
          <button 
            @click="toggleHabit(habit.id)" 
            class="relative w-6 h-6 rounded-md border flex items-center justify-center transition-all duration-200 focus:outline-none"
            :class="habit.completedToday ? `bg-${habit.color}-500 border-${habit.color}-500 text-white` : 'border-zinc-600 hover:border-zinc-400 text-transparent'"
          >
            <Check class="w-4 h-4" :class="{'scale-100 opacity-100': habit.completedToday, 'scale-50 opacity-0': !habit.completedToday}" style="transition: all 0.2s;" />
          </button>
          
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-base">{{ habit.icon }}</span>
              <span class="text-sm font-medium text-zinc-200 truncate" :class="{'line-through text-zinc-500': habit.completedToday}">{{ habit.name }}</span>
            </div>
          </div>
          
          <div v-if="habit.streak > 0" class="flex items-center gap-1 text-xs font-medium text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-md">
            🔥 {{ habit.streak }} дней
          </div>
        </div>
      </VueDraggable>
    </div>

    <button v-if="habitsList.length > 0" @click="showAddModal = true" class="mt-4 w-full py-2.5 border border-dashed border-zinc-700 hover:border-indigo-500/50 rounded-xl text-indigo-400 hover:text-indigo-300 text-sm font-medium flex items-center justify-center gap-2 transition-colors">
      <Plus class="w-4 h-4" /> Добавить привычку
    </button>

    <!-- Add Modal -->
    <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div class="bg-zinc-900 rounded-2xl border border-white/10 p-6 w-full max-w-sm shadow-2xl">
        <h3 class="text-lg font-semibold text-white mb-4">Новая привычка</h3>
        
        <div class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-zinc-400 mb-1">Название</label>
            <input v-model="newHabit.name" type="text" class="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" placeholder="Например: Утренняя зарядка" @keyup.enter="saveHabit" />
          </div>
          
          <div>
            <label class="block text-xs font-medium text-zinc-400 mb-2">Иконка</label>
            <div class="grid grid-cols-6 gap-2">
              <button v-for="emoji in emojis" :key="emoji" @click="newHabit.icon = emoji" class="w-8 h-8 rounded-lg flex items-center justify-center text-lg hover:bg-zinc-800 transition-colors" :class="{'bg-zinc-800 ring-1 ring-white/20': newHabit.icon === emoji}">
                {{ emoji }}
              </button>
            </div>
          </div>
          
          <div>
            <label class="block text-xs font-medium text-zinc-400 mb-2">Цвет</label>
            <div class="grid grid-cols-8 gap-2">
              <button v-for="c in colors" :key="c" @click="newHabit.color = c" class="w-6 h-6 rounded-full transition-transform" :class="[colorMap[c], {'scale-125 ring-2 ring-white/50 ring-offset-2 ring-offset-zinc-900': newHabit.color === c}]">
              </button>
            </div>
          </div>
          
          <div>
            <label class="block text-xs font-medium text-zinc-400 mb-1">Частота</label>
            <div class="flex gap-2 bg-zinc-950 p-1 rounded-lg border border-zinc-800">
              <button @click="newHabit.frequency = 'daily'" class="flex-1 py-1 text-xs font-medium rounded-md transition-colors" :class="newHabit.frequency === 'daily' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'">Ежедневно</button>
              <button @click="newHabit.frequency = 'weekly'" class="flex-1 py-1 text-xs font-medium rounded-md transition-colors" :class="newHabit.frequency === 'weekly' ? 'bg-zinc-800 text-white' : 'text-zinc-500 hover:text-zinc-300'">Еженедельно</button>
            </div>
          </div>
        </div>
        
        <div class="flex gap-3 mt-6">
          <button @click="showAddModal = false" class="flex-1 py-2 text-sm font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors">Отмена</button>
          <button @click="saveHabit" :disabled="!newHabit.name.trim()" class="flex-1 py-2 text-sm font-medium text-white bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors">Сохранить</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #3f3f46;
  border-radius: 20px;
}
</style>
