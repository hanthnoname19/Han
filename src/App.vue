<script setup lang="ts">
import { RouterView } from 'vue-router'
import { Toaster } from 'vue-sonner'
</script>

<template>
  <Toaster
    theme="dark"
    position="bottom-right"
    :rich-colors="true"
    :toast-options="{
      style: {
        background: '#18181b',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        color: '#fafafa',
      },
    }"
  />
  <RouterView />
</template>
