<script setup lang="ts">
import { computed, ref } from 'vue';
import { useAuthStore } from '@/stores/auth.store';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const showDropdown = ref(false);

const userInitials = computed(() => {
  if (!authStore.user) return '';
  const name = authStore.user.displayName;
  if (name) return name.charAt(0).toUpperCase();
  const email = authStore.user.email;
  return email ? email.charAt(0).toUpperCase() : '?';
});

const handleLogout = async () => {
  await authStore.logout();
  router.push('/login');
};
</script>

<template>
  <header class="fixed top-0 left-0 right-0 h-16 w-full z-50 bg-zinc-900/80 backdrop-blur border-b border-white/10">
    <div class="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
      <div class="flex items-center space-x-2">
        <svg class="w-6 h-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
        </svg>
        <span class="text-xl font-bold text-white hidden sm:block">Productivity Hub</span>
      </div>

      <div class="relative" v-if="authStore.user">
        <button 
          @click="showDropdown = !showDropdown"
          class="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-zinc-900"
        >
          {{ userInitials }}
        </button>

        <div 
          v-if="showDropdown" 
          class="absolute right-0 mt-2 w-48 bg-zinc-900 border border-white/10 rounded-md shadow-lg py-1 z-50"
        >
          <div class="px-4 py-2 text-sm text-zinc-400 border-b border-white/10">
            {{ authStore.user.email }}
          </div>
          <button 
            @click="handleLogout"
            class="block w-full text-left px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            Выйти
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
