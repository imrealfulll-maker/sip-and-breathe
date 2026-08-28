<script setup lang="ts">
// 클릭으로 1~5 별점을 고르는 재사용 컴포넌트. v-model 로 값 연결.
defineProps<{ modelValue: number }>();
const emit = defineEmits<{ (e: "update:modelValue", v: number): void }>();
</script>

<template>
  <span class="stars">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      :class="{ on: n <= modelValue }"
      @click="emit('update:modelValue', n)"
    >★</button>
  </span>
</template>

<style scoped>
.stars button {
  background: none; border: none; cursor: pointer;
  font-size: 1.4rem; color: #d6cfc4; padding: 0 1px; line-height: 1;
}
.stars button.on { color: #e0a100; }
</style>
