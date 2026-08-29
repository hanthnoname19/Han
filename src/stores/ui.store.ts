import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useUiStore = defineStore('ui', () => {
  const sidebarOpen = ref<boolean>(false);
  const aiLoading = ref<boolean>(false);
  const aiRecommendation = ref<string | null>(null);
  const aiLastFetched = ref<Date | null>(null);

  const toggleSidebar = () => {
    sidebarOpen.value = !sidebarOpen.value;
  };

  const setAiRecommendation = (text: string) => {
    aiRecommendation.value = text;
    aiLastFetched.value = new Date();
  };

  const clearAiRecommendation = () => {
    aiRecommendation.value = null;
  };

  return {
    sidebarOpen,
    aiLoading,
    aiRecommendation,
    aiLastFetched,
    toggleSidebar,
    setAiRecommendation,
    clearAiRecommendation
  };
});
