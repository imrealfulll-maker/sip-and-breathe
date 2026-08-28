<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "../api";
import RatingStars from "../components/RatingStars.vue";
import AromaTagPicker from "../components/AromaTagPicker.vue";

const route = useRoute();
const router = useRouter();
const drinkId = Number(route.params.id);

const CAT_LABEL: Record<string, string> = {
  WHISKY: "위스키", WINE: "와인", BEER: "맥주",
  SAKE: "전통주·사케", BRANDY: "브랜디", COCKTAIL: "칵테일", ETC: "기타",
};

const drink = ref<any>(null);
const notes = ref<any[]>([]);
const loading = ref(true);
const error = ref("");
const showForm = ref(false);
const saving = ref(false);

const blank = () => ({
  tastedAt: new Date().toISOString().slice(0, 10),
  servingStyle: "",
  aromaIntensity: 0,
  finishNote: "",
  tasteRating: 0,
  preferenceRating: 0,
  comment: "",
  aromaTagIds: [] as number[],
});
const form = ref(blank());

async function load() {
  loading.value = true;
  error.value = "";
  try {
    drink.value = await api(`/drinks/${drinkId}`);
    notes.value = await api(`/notes?drinkId=${drinkId}`);
  } catch (e: any) {
    error.value = e.message;
  } finally {
    loading.value = false;
  }
}

async function addNote() {
  if (!form.value.tasteRating || !form.value.preferenceRating) {
    error.value = "맛 별점과 취향 별점은 필수입니다";
    return;
  }
  saving.value = true;
  error.value = "";
  try {
    await api("/notes", {
      method: "POST",
      body: JSON.stringify({
        drinkId,
        tastedAt: form.value.tastedAt || undefined,
        servingStyle: form.value.servingStyle || undefined,
        aromaIntensity: form.value.aromaIntensity || undefined,
        finishNote: form.value.finishNote || undefined,
        tasteRating: form.value.tasteRating,
        preferenceRating: form.value.preferenceRating,
        comment: form.value.comment || undefined,
        aromaTagIds: form.value.aromaTagIds,
      }),
    });
    form.value = blank();
    showForm.value = false;
    await load();
  } catch (e: any) {
    error.value = e.message;
  } finally {
    saving.value = false;
  }
}

async function delNote(id: number) {
  if (!confirm("이 노트를 삭제할까요?")) return;
  await api(`/notes/${id}`, { method: "DELETE" });
  await load();
}

const showStars = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);
</script>

<template>
  <section>
    <button class="back" @click="router.push('/drinks')">← 내 술</button>

    <p v-if="loading">불러오는 중...</p>
    <p v-else-if="error && !drink" class="error">{{ error }}</p>

    <template v-else-if="drink">
      <div class="drinkhead">
        <span class="cat">{{ CAT_LABEL[drink.category] ?? drink.category }}</span>
        <h2>{{ drink.name }}</h2>
        <div class="meta">
          <span v-if="drink.brand">{{ drink.brand }}</span>
          <span v-if="drink.abv != null">{{ drink.abv }}%</span>
          <span v-if="drink.origin">{{ drink.origin }}</span>
        </div>
      </div>

      <div class="notehead">
        <h3>테이스팅 노트 ({{ notes.length }})</h3>
        <button class="add" @click="showForm = !showForm">+ 노트 작성</button>
      </div>

      <form v-if="showForm" class="noteform" @submit.prevent="addNote">
        <div class="row">
          <label>마신 날짜<input v-model="form.tastedAt" type="date" /></label>
          <label>마신 방법<input v-model="form.servingStyle" placeholder="니트/온더락 등" /></label>
        </div>
        <div class="row">
          <label>맛 별점 *<RatingStars v-model="form.tasteRating" /></label>
          <label>개인 취향 별점 *<RatingStars v-model="form.preferenceRating" /></label>
          <label>향 강도<RatingStars v-model="form.aromaIntensity" /></label>
        </div>
        <label>향 (여러 개 선택)</label>
        <AromaTagPicker v-model="form.aromaTagIds" />
        <label>피니시 메모<input v-model="form.finishNote" placeholder="여운/뒷맛" /></label>
        <label>총평<textarea v-model="form.comment" rows="2" placeholder="한줄평"></textarea></label>
        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit" :disabled="saving">{{ saving ? "저장 중..." : "노트 저장" }}</button>
      </form>

      <p v-if="notes.length === 0" class="empty">아직 노트가 없어요.</p>
      <article v-for="n in notes" :key="n.id" class="note">
        <div class="noterow">
          <div class="dates">{{ (n.tastedAt || "").slice(0, 10) }}</div>
          <button class="del" @click="delNote(n.id)">삭제</button>
        </div>
        <div class="nrating">
          맛 <b class="s">{{ showStars(n.tasteRating) }}</b>
          &nbsp; 취향 <b class="s">{{ showStars(n.preferenceRating) }}</b>
        </div>
        <div v-if="n.aromas?.length" class="aromas">
          <span v-for="a in n.aromas" :key="a.aromaTagId" class="tag">{{ a.aromaTag.name }}</span>
        </div>
        <div v-if="n.finishNote" class="finish">피니시: {{ n.finishNote }}</div>
        <p v-if="n.comment" class="comment">{{ n.comment }}</p>
      </article>
    </template>
  </section>
</template>

<style scoped>
.back { background: none; border: none; color: var(--muted); cursor: pointer; padding: 0; margin-bottom: 1rem; }
.drinkhead .cat { font-size: 0.8rem; color: var(--accent); font-weight: 600; }
.drinkhead h2 { margin: 0.2rem 0; }
.drinkhead .meta { display: flex; gap: 0.7rem; color: var(--muted); font-size: 0.9rem; }
.notehead { display: flex; justify-content: space-between; align-items: center; margin: 1.5rem 0 0.75rem; }
.add { border: none; background: var(--accent); color: #fff; padding: 0.45rem 0.9rem; border-radius: 8px; cursor: pointer; }
.noteform { border: 1px solid var(--border); border-radius: 12px; padding: 1rem; background: var(--card); display: flex; flex-direction: column; gap: 0.7rem; margin-bottom: 1.25rem; }
.noteform .row { display: flex; gap: 1rem; flex-wrap: wrap; }
.noteform label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.85rem; color: var(--muted); }
.noteform input, .noteform textarea { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.95rem; color: var(--text); }
.noteform > button { align-self: flex-start; border: none; background: var(--accent); color: #fff; padding: 0.55rem 1.1rem; border-radius: 8px; cursor: pointer; }

.note { border: 1px solid var(--border); border-radius: 12px; padding: 0.9rem 1rem; background: var(--card); margin-bottom: 0.8rem; }
.noterow { display: flex; justify-content: space-between; }
.dates { color: var(--muted); font-size: 0.85rem; }
.del { background: none; border: none; color: #c66; cursor: pointer; font-size: 0.8rem; }
.nrating { margin: 0.3rem 0; }
.nrating .s { color: #e0a100; font-weight: 400; }
.aromas { display: flex; flex-wrap: wrap; gap: 0.3rem; margin: 0.4rem 0; }
.tag { font-size: 0.75rem; background: #f0e9df; color: var(--text); border-radius: 999px; padding: 0.15rem 0.55rem; }
.finish { font-size: 0.85rem; color: var(--muted); }
.comment { margin: 0.4rem 0 0; }
.empty { color: var(--muted); }
.error { color: #d33; }
</style>
