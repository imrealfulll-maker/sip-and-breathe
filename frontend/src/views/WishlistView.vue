<script setup lang="ts">
import { ref, onMounted } from "vue";
import { api } from "../api";

const CATEGORIES = [
  { value: "WHISKY", label: "위스키" }, { value: "WINE", label: "와인" },
  { value: "BEER", label: "맥주" }, { value: "SAKE", label: "전통주·사케" },
  { value: "BRANDY", label: "브랜디" }, { value: "COCKTAIL", label: "칵테일" }, { value: "ETC", label: "기타" },
];
const catLabel = (v: string | null) => CATEGORIES.find((c) => c.value === v)?.label ?? "";

const items = ref<any[]>([]);
const form = ref({ name: "", category: "", memo: "" });
const loading = ref(true);
const error = ref("");

async function load() {
  loading.value = true;
  try { items.value = await api("/wishlist"); }
  catch (e: any) { error.value = e.message; }
  finally { loading.value = false; }
}
async function add() {
  if (!form.value.name) return;
  await api("/wishlist", {
    method: "POST",
    body: JSON.stringify({
      name: form.value.name,
      category: form.value.category || undefined,
      memo: form.value.memo || undefined,
    }),
  });
  form.value = { name: "", category: "", memo: "" };
  await load();
}
async function del(id: number) {
  await api(`/wishlist/${id}`, { method: "DELETE" });
  await load();
}
onMounted(load);
</script>

<template>
  <section>
    <h2>위시리스트</h2>
    <p class="sub">마셔보고 싶은 술</p>

    <form class="addform" @submit.prevent="add">
      <input v-model="form.name" placeholder="술 이름 *" />
      <select v-model="form.category">
        <option value="">종류(선택)</option>
        <option v-for="c in CATEGORIES" :key="c.value" :value="c.value">{{ c.label }}</option>
      </select>
      <input v-model="form.memo" placeholder="메모 (선택)" />
      <button type="submit">추가</button>
    </form>

    <p v-if="loading">불러오는 중...</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="items.length === 0" class="empty">위시리스트가 비어 있어요.</p>

    <ul v-else class="list">
      <li v-for="it in items" :key="it.id">
        <div>
          <b>{{ it.name }}</b>
          <span v-if="it.category" class="cat">{{ catLabel(it.category) }}</span>
          <div v-if="it.memo" class="memo">{{ it.memo }}</div>
        </div>
        <button class="del" @click="del(it.id)">삭제</button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h2 { margin-bottom: 0.2rem; }
.sub { color: var(--muted); margin-top: 0; }
.addform { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 1rem 0; padding: 1rem; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
.addform input { flex: 1; min-width: 120px; padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; }
.addform select { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; }
.addform button { border: none; background: var(--accent); color: #fff; border-radius: 8px; padding: 0 1rem; cursor: pointer; }
.list { list-style: none; padding: 0; margin: 0; }
.list li { display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; border: 1px solid var(--border); border-radius: 10px; background: var(--card); margin-bottom: 0.5rem; }
.cat { font-size: 0.75rem; color: var(--accent); margin-left: 0.5rem; }
.memo { color: var(--muted); font-size: 0.85rem; margin-top: 0.2rem; }
.del { background: none; border: none; color: #c66; cursor: pointer; }
.empty, .error { color: var(--muted); }
.error { color: #d33; }
</style>
