<script setup lang="ts">
import { ref, onMounted } from "vue";
import { api } from "../api";

type Drink = {
  id: number;
  name: string;
  category: string;
  brand?: string | null;
  abv?: number | null;
  noteCount: number;
  avgTasteRating: number | null;
  avgPreferenceRating: number | null;
};

const CATEGORIES = [
  { value: "WHISKY", label: "위스키" },
  { value: "WINE", label: "와인" },
  { value: "BEER", label: "맥주" },
  { value: "SAKE", label: "전통주·사케" },
  { value: "BRANDY", label: "브랜디" },
  { value: "COCKTAIL", label: "칵테일" },
  { value: "ETC", label: "기타" },
];
const catLabel = (v: string) => CATEGORIES.find((c) => c.value === v)?.label ?? v;

const drinks = ref<Drink[]>([]);
const loading = ref(true);
const error = ref("");
const viewMode = ref<"card" | "list">("card");
const showForm = ref(false);
const form = ref({ name: "", category: "WHISKY", brand: "", abv: "" });
const saving = ref(false);

async function load() {
  loading.value = true;
  error.value = "";
  try {
    drinks.value = await api<Drink[]>("/drinks");
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function addDrink() {
  if (!form.value.name) return;
  saving.value = true;
  try {
    await api("/drinks", {
      method: "POST",
      body: JSON.stringify({
        name: form.value.name,
        category: form.value.category,
        brand: form.value.brand || undefined,
        abv: form.value.abv ? Number(form.value.abv) : undefined,
      }),
    });
    form.value = { name: "", category: "WHISKY", brand: "", abv: "" };
    showForm.value = false;
    await load();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}

function stars(v: number | null) {
  if (v == null) return "—";
  return "★".repeat(Math.round(v)) + "☆".repeat(5 - Math.round(v)) + ` ${v.toFixed(1)}`;
}

onMounted(load);
</script>

<template>
  <section>
    <div class="head">
      <h2>내가 먹은 술</h2>
      <div class="actions">
        <div class="toggle">
          <button :class="{ on: viewMode === 'card' }" @click="viewMode = 'card'">카드</button>
          <button :class="{ on: viewMode === 'list' }" @click="viewMode = 'list'">목록</button>
        </div>
        <button class="add" @click="showForm = !showForm">+ 술 추가</button>
      </div>
    </div>

    <form v-if="showForm" class="addform" @submit.prevent="addDrink">
      <input v-model="form.name" placeholder="술 이름 *" />
      <select v-model="form.category">
        <option v-for="c in CATEGORIES" :key="c.value" :value="c.value">{{ c.label }}</option>
      </select>
      <input v-model="form.brand" placeholder="브랜드 (선택)" />
      <input v-model="form.abv" placeholder="도수 %" type="number" step="0.1" />
      <button type="submit" :disabled="saving">{{ saving ? "저장 중..." : "저장" }}</button>
    </form>

    <p v-if="loading">불러오는 중...</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="drinks.length === 0" class="empty">아직 기록한 술이 없어요. "+ 술 추가"로 시작하세요.</p>

    <!-- 카드 보기 -->
    <div v-else-if="viewMode === 'card'" class="grid">
      <router-link v-for="d in drinks" :key="d.id" :to="`/drinks/${d.id}`" class="card">
        <div class="cat">{{ catLabel(d.category) }}</div>
        <h3>{{ d.name }}</h3>
        <div class="meta">
          <span v-if="d.brand">{{ d.brand }}</span>
          <span v-if="d.abv != null">{{ d.abv }}%</span>
        </div>
        <div class="ratings">
          <div>맛 <b>{{ stars(d.avgTasteRating) }}</b></div>
          <div>취향 <b>{{ stars(d.avgPreferenceRating) }}</b></div>
        </div>
        <div class="notecount">노트 {{ d.noteCount }}개</div>
      </router-link>
    </div>

    <!-- 목록 보기 -->
    <table v-else class="list">
      <thead>
        <tr><th>이름</th><th>종류</th><th>도수</th><th>맛</th><th>취향</th><th>노트</th></tr>
      </thead>
      <tbody>
        <tr v-for="d in drinks" :key="d.id" @click="$router.push(`/drinks/${d.id}`)">
          <td class="name">{{ d.name }}</td>
          <td>{{ catLabel(d.category) }}</td>
          <td>{{ d.abv != null ? d.abv + "%" : "—" }}</td>
          <td>{{ stars(d.avgTasteRating) }}</td>
          <td>{{ stars(d.avgPreferenceRating) }}</td>
          <td>{{ d.noteCount }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem; }
.actions { display: flex; gap: 0.5rem; align-items: center; }
.toggle button { border: 1px solid var(--border); background: none; padding: 0.35rem 0.7rem; cursor: pointer; color: var(--muted); }
.toggle button:first-child { border-radius: 8px 0 0 8px; }
.toggle button:last-child { border-radius: 0 8px 8px 0; border-left: none; }
.toggle button.on { background: var(--accent); color: #fff; border-color: var(--accent); }
.add { border: none; background: var(--accent); color: #fff; padding: 0.45rem 0.9rem; border-radius: 8px; cursor: pointer; }
.addform { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; padding: 1rem; border: 1px solid var(--border); border-radius: 12px; background: var(--card); }
.addform input, .addform select { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; }
.addform input { flex: 1; min-width: 120px; }
.addform button { border: none; background: var(--accent); color: #fff; border-radius: 8px; padding: 0 1rem; cursor: pointer; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
.card { border: 1px solid var(--border); border-radius: 12px; padding: 1rem; background: var(--card); text-decoration: none; color: inherit; display: block; transition: box-shadow 0.15s; }
.card:hover { box-shadow: 0 3px 12px rgba(0,0,0,0.08); }
.cat { font-size: 0.75rem; color: var(--accent); font-weight: 600; }
.card h3 { margin: 0.3rem 0; }
.meta { display: flex; gap: 0.6rem; color: var(--muted); font-size: 0.85rem; }
.ratings { margin-top: 0.6rem; font-size: 0.85rem; display: flex; flex-direction: column; gap: 0.2rem; }
.ratings b { color: #c9920f; font-weight: 500; }
.notecount { margin-top: 0.5rem; font-size: 0.8rem; color: var(--muted); }

.list { width: 100%; border-collapse: collapse; background: var(--card); }
.list th, .list td { text-align: left; padding: 0.6rem 0.75rem; border-bottom: 1px solid var(--border); font-size: 0.9rem; }
.list th { color: var(--muted); font-weight: 600; }
.list tbody tr { cursor: pointer; }
.list tbody tr:hover { background: #f5f1ea; }
.list .name { font-weight: 600; }

.empty, .error { color: var(--muted); }
.error { color: #d33; }
</style>
