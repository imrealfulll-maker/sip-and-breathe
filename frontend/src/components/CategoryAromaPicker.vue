<script setup lang="ts">
// 한 카테고리(예: 과일)의 구체적 향 선택 — 프리셋(가나다) 토글 + 직접 입력. v-model(string[]).
import { ref } from "vue";

const props = defineProps<{ modelValue: string[]; presets: string[] }>();
const emit = defineEmits<{ (e: "update:modelValue", v: string[]): void }>();

const open = ref(false);
const custom = ref("");

function toggle(name: string) {
  const s = new Set(props.modelValue);
  s.has(name) ? s.delete(name) : s.add(name);
  emit("update:modelValue", [...s]);
}
function remove(name: string) {
  emit("update:modelValue", props.modelValue.filter((n) => n !== name));
}
function addCustom() {
  const v = custom.value.trim();
  if (v && !props.modelValue.includes(v)) emit("update:modelValue", [...props.modelValue, v]);
  custom.value = "";
}
</script>

<template>
  <div class="cap">
    <div class="selrow">
      <span v-for="n in modelValue" :key="n" class="chip sel">
        {{ n }}<button type="button" @click="remove(n)" aria-label="제거">×</button>
      </span>
      <button type="button" class="toggle" @click="open = !open">{{ open ? "접기" : "+ 향" }}</button>
    </div>

    <div v-if="open" class="panel">
      <div class="presets">
        <button
          v-for="p in presets"
          :key="p"
          type="button"
          :class="{ on: modelValue.includes(p) }"
          @click="toggle(p)"
        >{{ p }}</button>
      </div>
      <div class="customrow">
        <input v-model="custom" placeholder="기타 직접 입력" @keydown.enter.prevent="addCustom" />
        <button type="button" @click="addCustom">추가</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cap { margin: 0.15rem 0 0.5rem; }
.selrow { display: flex; flex-wrap: wrap; gap: 0.3rem; align-items: center; }
.chip { font-size: 0.75rem; border-radius: 999px; padding: 0.12rem 0.5rem; background: #f0e9df; }
.chip.sel button { border: none; background: none; cursor: pointer; margin-left: 0.2rem; color: var(--muted); }
.toggle { font-size: 0.75rem; border: 1px dashed var(--border); background: none; border-radius: 999px; padding: 0.12rem 0.55rem; cursor: pointer; color: var(--accent); }
.panel { margin-top: 0.4rem; padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; background: #faf8f5; }
.presets { display: flex; flex-wrap: wrap; gap: 0.3rem; }
.presets button { font-size: 0.75rem; border: 1px solid var(--border); background: #fff; border-radius: 999px; padding: 0.12rem 0.5rem; cursor: pointer; }
.presets button.on { background: var(--accent); color: #fff; border-color: var(--accent); }
.customrow { display: flex; gap: 0.3rem; margin-top: 0.4rem; }
.customrow input { flex: 1; padding: 0.35rem 0.5rem; border: 1px solid var(--border); border-radius: 6px; font-size: 0.8rem; }
.customrow button { border: none; background: var(--accent); color: #fff; border-radius: 6px; padding: 0 0.7rem; cursor: pointer; font-size: 0.8rem; }
</style>
