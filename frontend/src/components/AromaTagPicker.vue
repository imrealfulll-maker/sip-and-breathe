<script setup lang="ts">
// 향 태그 선택기 — /aroma-tags 를 그룹별로 보여주고 다중 선택. v-model 로 선택된 id 배열 연결.
import { ref, onMounted } from "vue";
import { api } from "../api";

const props = defineProps<{ modelValue: number[] }>();
const emit = defineEmits<{ (e: "update:modelValue", v: number[]): void }>();

type Tag = { id: number; name: string; group: string };
const groups = ref<Record<string, Tag[]>>({});

onMounted(async () => {
  const tags = await api<Tag[]>("/aroma-tags");
  const g: Record<string, Tag[]> = {};
  for (const t of tags) (g[t.group] ??= []).push(t);
  groups.value = g;
});

function toggle(id: number) {
  const s = new Set(props.modelValue);
  s.has(id) ? s.delete(id) : s.add(id);
  emit("update:modelValue", [...s]);
}
</script>

<template>
  <div class="picker">
    <div v-for="(tags, group) in groups" :key="group" class="group">
      <div class="gname">{{ group }}</div>
      <div class="tags">
        <button
          v-for="t in tags"
          :key="t.id"
          type="button"
          :class="{ on: modelValue.includes(t.id) }"
          @click="toggle(t.id)"
        >{{ t.name }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.picker { display: flex; flex-direction: column; gap: 0.6rem; max-height: 240px; overflow-y: auto; border: 1px solid var(--border); border-radius: 8px; padding: 0.6rem; }
.gname { font-size: 0.75rem; color: var(--muted); margin-bottom: 0.25rem; }
.tags { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-bottom: 0.3rem; }
.tags button { border: 1px solid var(--border); background: none; border-radius: 999px; padding: 0.2rem 0.6rem; font-size: 0.8rem; cursor: pointer; color: var(--text); }
.tags button.on { background: var(--accent); color: #fff; border-color: var(--accent); }
</style>
