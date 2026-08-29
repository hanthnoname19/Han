<script setup lang="ts">
import { ref, computed } from 'vue'
import { useTasksStore } from '@/stores/tasks.store'
import { VueDraggable } from 'vue-draggable-plus'
import { ListChecks, Trash2, CheckCircle2, Circle } from 'lucide-vue-next'
import type { Task } from '@/types'

const tasksStore = useTasksStore()

const filterTab = ref('all') // all, todo, in_progress, done
const filterPriority = ref('all') // all, high, medium, low

const newTaskTitle = ref('')
const newTaskPriority = ref('medium')
const showPrioritySelector = ref(false)

const filteredTasks = computed(() => {
  let list = tasksStore.tasks
  
  if (filterTab.value === 'todo') list = list.filter(t => t.status === 'todo')
  if (filterTab.value === 'in_progress') list = list.filter(t => t.status === 'in_progress')
  if (filterTab.value === 'done') list = list.filter(t => t.status === 'done')
  
  if (filterPriority.value !== 'all') list = list.filter(t => t.priority === filterPriority.value)
  
  return list
})

const tasksList = computed({
  get: () => filteredTasks.value,
  set: (val: Task[]) => tasksStore.reorderTasks(val)
})

const getPriorityColor = (priority: string) => {
  if (priority === 'high') return 'text-red-500'
  if (priority === 'medium') return 'text-yellow-500'
  return 'text-green-500'
}

const getPriorityBg = (priority: string) => {
  if (priority === 'high') return 'bg-red-500'
  if (priority === 'medium') return 'bg-yellow-500'
  return 'bg-green-500'
}

const getPriorityLabel = (priority: string) => {
  if (priority === 'high') return 'Высокий'
  if (priority === 'medium') return 'Средний'
  return 'Низкий'
}

const addTask = () => {
  if (!newTaskTitle.value.trim()) return
  tasksStore.addTask({
    title: newTaskTitle.value.trim(),
    priority: newTaskPriority.value as Task['priority'],
    status: 'todo',
    order: tasksStore.tasks.length,
  })
  newTaskTitle.value = ''
  showPrioritySelector.value = false
}

const toggleTaskStatus = (task: Task) => {
  const newStatus = task.status === 'done' ? 'todo' : 'done'
  tasksStore.updateTask(task.id, { status: newStatus })
}

const formatDueDate = (date: any) => {
  if (!date) return ''
  const d = typeof date?.toDate === 'function' ? date.toDate() : new Date(date)
  return d.toLocaleDateString('ru-RU')
}

const deleteTask = (id: string) => {
  tasksStore.deleteTask(id)
}
</script>

<template>
  <div class="bg-zinc-900/50 rounded-2xl p-6 border border-white/10 flex flex-col max-h-[600px] h-full">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-2">
        <ListChecks class="w-5 h-5 text-indigo-500" />
        <h2 class="text-lg font-semibold text-white">Задачи</h2>
      </div>
      
      <div class="flex gap-1">
        <button v-for="p in ['all', 'high', 'medium', 'low']" :key="p" @click="filterPriority = p" 
          class="w-6 h-6 rounded-full flex items-center justify-center transition-colors"
          :class="filterPriority === p ? 'bg-zinc-800 ring-1 ring-white/20' : 'hover:bg-zinc-800/50'"
        >
          <span v-if="p === 'all'" class="text-[10px] text-zinc-400 font-medium">Все</span>
          <span v-else class="w-2 h-2 rounded-full" :class="getPriorityBg(p)"></span>
        </button>
      </div>
    </div>

    <!-- Filter Tabs -->
    <div class="flex gap-1 p-1 bg-zinc-950/50 rounded-xl mb-4 border border-zinc-800/50">
      <button 
        v-for="tab in [{id: 'all', label: 'Все'}, {id: 'todo', label: 'К выполнению'}, {id: 'in_progress', label: 'В процессе'}, {id: 'done', label: 'Готово'}]" 
        :key="tab.id"
        @click="filterTab = tab.id"
        class="flex-1 py-1 text-xs font-medium rounded-lg transition-all"
        :class="filterTab === tab.id ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-300'"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Task List -->
    <div class="flex-1 overflow-y-auto pr-1 custom-scrollbar mb-4 space-y-2">
      <div v-if="filteredTasks.length === 0" class="h-full flex flex-col items-center justify-center text-center py-8">
        <div class="w-12 h-12 rounded-full bg-zinc-800/50 flex items-center justify-center mb-3">
          <ListChecks class="w-6 h-6 text-zinc-600" />
        </div>
        <p class="text-sm text-zinc-500">Нет задач. Добавьте первую!</p>
      </div>

      <VueDraggable v-else v-model="tasksList" :animation="150" handle=".drag-handle" class="space-y-2">
        <div v-for="task in filteredTasks" :key="task.id" class="flex items-center gap-3 p-3 rounded-xl bg-zinc-800/30 hover:bg-zinc-800/50 border border-transparent hover:border-white/5 transition-colors group relative overflow-hidden">
          <div class="absolute left-0 top-0 bottom-0 w-1" :class="getPriorityBg(task.priority)"></div>
          
          <div class="drag-handle cursor-grab active:cursor-grabbing text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity pl-1">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/></svg>
          </div>
          
          <button @click="toggleTaskStatus(task)" class="text-zinc-500 hover:text-indigo-400 transition-colors focus:outline-none shrink-0">
            <CheckCircle2 v-if="task.status === 'done'" class="w-5 h-5 text-indigo-500" />
            <Circle v-else class="w-5 h-5" />
          </button>
          
          <div class="flex-1 min-w-0">
            <p class="text-sm text-zinc-200 truncate transition-all duration-300" :class="{'line-through text-zinc-500': task.status === 'done'}">{{ task.title }}</p>
            <div class="flex items-center gap-2 mt-0.5">
              <span class="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-800 text-zinc-400 border border-white/5">
                {{ getPriorityLabel(task.priority) }}
              </span>
              <span v-if="task.dueDate" class="text-[10px] text-zinc-500">{{ formatDueDate(task.dueDate) }}</span>
            </div>
          </div>
          
          <button @click="deleteTask(task.id)" class="opacity-0 group-hover:opacity-100 p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all">
            <Trash2 class="w-4 h-4" />
          </button>
        </div>
      </VueDraggable>
    </div>

    <div class="relative mt-auto border border-zinc-800 focus-within:border-indigo-500/50 bg-zinc-950/50 rounded-xl p-1 flex items-center transition-colors">
      <input 
        v-model="newTaskTitle" 
        type="text" 
        placeholder="Добавить задачу..." 
        class="flex-1 bg-transparent border-none text-sm text-white px-3 py-2 focus:outline-none focus:ring-0 placeholder-zinc-600"
        @keyup.enter="addTask"
      />
      
      <div class="relative">
        <button @click="showPrioritySelector = !showPrioritySelector" class="p-2 rounded-lg hover:bg-zinc-800 transition-colors flex items-center">
          <div class="w-2.5 h-2.5 rounded-full" :class="getPriorityBg(newTaskPriority)"></div>
        </button>
        
        <div v-if="showPrioritySelector" class="absolute bottom-full right-0 mb-2 p-1.5 bg-zinc-800 rounded-xl border border-white/10 shadow-xl flex gap-1 z-10">
          <button v-for="p in ['high', 'medium', 'low']" :key="p" @click="newTaskPriority = p; showPrioritySelector = false" class="w-8 h-8 rounded-lg hover:bg-zinc-700 flex items-center justify-center transition-colors">
            <div class="w-3 h-3 rounded-full" :class="getPriorityBg(p)"></div>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
  height: 4px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #3f3f46;
  border-radius: 20px;
}
</style>
