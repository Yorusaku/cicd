<script setup lang="ts">
import { BaseButton } from '@demo/ui'
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <main class="page">
    <h1>Monorepo MVP</h1>
    <p>这个页面用到了工作区里的 @demo/ui 组件。</p>
    <p>点击次数：{{ count }}</p>
    <BaseButton label="点我" @click="count += 1" />
  </main>
</template>

<style scoped>
.page {
  max-width: 640px;
  margin: 64px auto;
  font-family: system-ui, sans-serif;
}
</style>
