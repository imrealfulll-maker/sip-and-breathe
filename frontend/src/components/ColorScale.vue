<script setup lang="ts">
// 위스키 색상 스케일 (0.0~2.0). 옅은 노랑 → 진한 마호가니. 클릭 선택. v-model(number|null).
defineProps<{ modelValue: number | null }>();
const emit = defineEmits<{ (e: "update:modelValue", v: number): void }>();

const steps = Array.from({ length: 21 }, (_, i) => +(i * 0.1).toFixed(1));

function colorFor(v: number) {
  const t = v / 2;
  const a = [247, 238, 196]; // 옅은 노랑
  const b = [92, 46, 12]; // 진한 갈색
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
</script>

<template>
  <div class="colorscale">
    <div class="swatches">
      <button
        v-for="s in steps"
        :key="s"
        type="button"
        :style="{ background: colorFor(s) }"
        :class="{ sel: modelValue === s }"
        :title="s.toFixed(1)"
        @click="emit('update:modelValue', s)"
      ></button>
    </div>
    <div class="val">{{ modelValue != null ? modelValue.toFixed(1) : "미선택" }}</div>
  </div>
</template>

<style scoped>
.colorscale { display: flex; align-items: center; gap: 0.6rem; flex-wrap: wrap; }
.swatches { display: flex; flex: 1; min-width: 220px; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
.swatches button { flex: 1; height: 26px; border: none; cursor: pointer; padding: 0; }
.swatches button.sel { outline: 2px solid #2b2620; outline-offset: -2px; z-index: 1; }
.val { font-size: 0.85rem; color: var(--muted); min-width: 3em; }
</style>
