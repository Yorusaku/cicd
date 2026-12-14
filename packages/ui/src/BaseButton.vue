<script setup lang="ts">
defineProps<{
  label: string
  disabled?: boolean
}>()

const emit = defineEmits<{
  click: []
}>()
</script>

<template>
  <button class="base-button" :disabled="disabled" @click="emit('click')">
    {{ label }}
  </button>
</template>

<style scoped>
.base-button {
  padding: 8px 16px;
  border: 1px solid #2b6cb0;
  border-radius: 6px;
  background-color: #2b6cb0;
  color: #fff;
  cursor: pointer;
}

.base-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
