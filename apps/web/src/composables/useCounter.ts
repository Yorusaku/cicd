import { computed, ref } from 'vue'

export function useCounter(initial = 0) {
  const count = ref(initial)
  const double = computed(() => count.value * 2)

  function increase() {
    count.value += 1
  }

  return { count, double, increase }
}
