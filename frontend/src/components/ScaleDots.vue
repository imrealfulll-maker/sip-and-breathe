<script setup lang="ts">
// 0~max 척도 입력 (점 클릭). 양극 라벨(left/right) 선택적. v-model.
withDefaults(
  defineProps<{ modelValue: number; max?: number; leftLabel?: string; rightLabel?: string }>(),
  { max: 5 }
);
const emit = defineEmits<{ (e: "update:modelValue", v: number): void }>();

function set(n: number, current: number) {
  // 이미 선택된 최고점을 다시 누르면 한 단계 내림(0까지 가능)
  emit("update:modelValue", n === current ? n - 1 : n);
}
</script>

<template>
  <div class="scale">
    <span v-if="leftLabel" class="lbl">{{ leftLabel }}</span>
    <div class="dots">
      <button
        v-for="n in max"
        :key="n"
        type="button"
        :class="{ on: n <= modelValue }"
        @click="set(n, modelValue)"
        :aria-label="`${n}`"
      ></button>
    </div>
    <span v-if="rightLabel" class="lbl">{{ rightLabel }}</span>
  </div>
</template>

<style scoped>
.scale { display: flex; align-items: center; gap: 0.5rem; }
.lbl { font-size: 0.72rem; color: var(--muted); white-space: nowrap; min-width: 3.2em; }
.lbl:last-child { text-align: right; }
.dots { display: flex; gap: 0.3rem; }
.dots button {
  width: 18px; height: 18px; border-radius: 50%;
  border: 1px solid var(--border); background: #fff; cursor: pointer; padding: 0;
}
.dots button.on { background: var(--accent); border-color: var(--accent); }
</style>
