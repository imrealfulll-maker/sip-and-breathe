<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "../api";
import RatingStars from "../components/RatingStars.vue";
import RadarChart from "../components/RadarChart.vue";
import ScaleDots from "../components/ScaleDots.vue";
import RadarInput from "../components/RadarInput.vue";
import ColorScale from "../components/ColorScale.vue";
import CategoryAromaPicker from "../components/CategoryAromaPicker.vue";
import { AROMA_AXES, PALATE_AXES, CHARACTERS, CATEGORY_LABEL, toAxisArray, blankScores } from "../tasting";

const route = useRoute();
const router = useRouter();
const drinkId = Number(route.params.id);

const drink = ref<any>(null);
const notes = ref<any[]>([]);
const loading = ref(true);
const error = ref("");
const showForm = ref(false);
const saving = ref(false);
const aromaPresets = ref<Record<string, string[]>>({}); // 카테고리별 프리셋(가나다)

const blank = () => ({
  tastedAt: new Date().toISOString().slice(0, 10),
  servingStyle: "",
  glassware: "",
  color: null as number | null,
  nose: blankScores(AROMA_AXES),
  noseAromas: Object.fromEntries(AROMA_AXES.map((a) => [a, [] as string[]])) as Record<string, string[]>,
  noseComment: "",
  palate: blankScores(PALATE_AXES),
  palateComment: "",
  retronasal: blankScores(AROMA_AXES),
  characters: Object.fromEntries(CHARACTERS.map((c) => [c.key, 0])) as Record<string, number>,
  finishLength: 0,
  finishNote: "",
  tasteRating: 0,
  preferenceRating: 0,
  comment: "",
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

async function loadPresets() {
  try {
    const tags = await api<{ name: string; group: string }[]>("/aroma-tags");
    const g: Record<string, string[]> = {};
    for (const t of tags) (g[t.group] ??= []).push(t.name);
    for (const k in g) g[k].sort((a, b) => a.localeCompare(b, "ko"));
    aromaPresets.value = g;
  } catch { /* 프리셋 없어도 직접 입력은 가능 */ }
}

async function addNote() {
  if (!form.value.tasteRating || !form.value.preferenceRating) {
    error.value = "총점과 취향은 필수입니다";
    return;
  }
  saving.value = true;
  error.value = "";
  try {
    await api("/notes", { method: "POST", body: JSON.stringify({ drinkId, ...form.value }) });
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
function colorSwatch(v: number) {
  const t = v / 2, a = [247, 238, 196], b = [92, 46, 12];
  const c = a.map((x, i) => Math.round(x + (b[i] - x) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}
// 노트의 noseAromas 중 값이 있는 카테고리만
function filledAromas(na: Record<string, string[]> | null | undefined) {
  if (!na) return [] as { cat: string; items: string[] }[];
  return Object.entries(na)
    .filter(([, v]) => Array.isArray(v) && v.length)
    .map(([cat, items]) => ({ cat, items }));
}

onMounted(() => { load(); loadPresets(); });
</script>

<template>
  <section>
    <button class="back" @click="router.push('/drinks')">← 내 술</button>

    <p v-if="loading">불러오는 중...</p>
    <p v-else-if="error && !drink" class="error">{{ error }}</p>

    <template v-else-if="drink">
      <div class="drinkhead">
        <span class="cat">{{ CATEGORY_LABEL[drink.category] ?? drink.category }}</span>
        <h2>{{ drink.name }}</h2>
        <div class="meta">
          <span v-if="drink.brand">{{ drink.brand }}</span>
          <span v-if="drink.abv != null">{{ drink.abv }}%</span>
          <span v-if="drink.origin">{{ drink.origin }}</span>
        </div>
      </div>

      <div class="notehead">
        <h3>테이스팅 노트 ({{ notes.length }})</h3>
        <button class="add" @click="showForm = !showForm">{{ showForm ? "닫기" : "+ 노트 작성" }}</button>
      </div>

      <!-- ===== 작성 폼 ===== -->
      <form v-if="showForm" class="noteform" @submit.prevent="addNote">
        <div class="fields">
          <label>마신 날짜<input v-model="form.tastedAt" type="date" /></label>
          <label>마신 방법<input v-model="form.servingStyle" placeholder="니트/온더락/하이볼" /></label>
          <label>글라스<input v-model="form.glassware" placeholder="글렌캐런 등" /></label>
        </div>

        <div class="block">
          <h4>색상</h4>
          <ColorScale v-model="form.color" />
        </div>

        <div class="block">
          <h4>향 / Nose</h4>
          <p class="hint">폴리곤의 점을 눌러 카테고리별 강도를 정하고, 아래에서 구체적 향을 담으세요.</p>
          <RadarInput :axes="AROMA_AXES" v-model="form.nose" color="#c88a3a" />
          <div class="aromalist">
            <div v-for="ax in AROMA_AXES" :key="ax" class="arow">
              <span class="axname">{{ ax }}</span>
              <CategoryAromaPicker v-model="form.noseAromas[ax]" :presets="aromaPresets[ax] || []" />
            </div>
          </div>
          <textarea v-model="form.noseComment" rows="2" placeholder="향 코멘트"></textarea>
        </div>

        <div class="block">
          <h4>맛 / Palate</h4>
          <p class="hint">폴리곤의 점을 눌러 맛 강도를 정하세요.</p>
          <RadarInput :axes="PALATE_AXES" v-model="form.palate" color="#c0392b" />
          <textarea v-model="form.palateComment" rows="2" placeholder="맛 코멘트"></textarea>
        </div>

        <div class="block">
          <h4>비후방 후각 / Retronasal</h4>
          <p class="hint">삼킨 뒤 코로 올라오는 향의 강도.</p>
          <RadarInput :axes="AROMA_AXES" v-model="form.retronasal" color="#8a5a2b" />
        </div>

        <div class="block">
          <h4>개성 / Characters</h4>
          <div class="charrows">
            <div v-for="c in CHARACTERS" :key="c.key" class="charrow">
              <ScaleDots v-model="form.characters[c.key]" :left-label="c.left" :right-label="c.right" />
            </div>
          </div>
        </div>

        <div class="block">
          <h4>피니시 / Finish</h4>
          <ScaleDots v-model="form.finishLength" left-label="짧다" right-label="길다" />
          <input v-model="form.finishNote" placeholder="피니시 메모 (남는 맛/향)" />
        </div>

        <div class="block">
          <h4>총평 &amp; 별점</h4>
          <div class="fields">
            <label>총점 <span class="req">*</span><RatingStars v-model="form.tasteRating" /></label>
            <label>취향 <span class="req">*</span><RatingStars v-model="form.preferenceRating" /></label>
          </div>
          <textarea v-model="form.comment" rows="3" placeholder="총평"></textarea>
        </div>

        <p v-if="error" class="error">{{ error }}</p>
        <button type="submit" class="save" :disabled="saving">{{ saving ? "저장 중..." : "노트 저장" }}</button>
      </form>

      <!-- ===== 노트 목록 ===== -->
      <p v-if="notes.length === 0 && !showForm" class="empty">아직 노트가 없어요.</p>

      <article v-for="n in notes" :key="n.id" class="note">
        <div class="noterow">
          <div class="dates">{{ (n.tastedAt || "").slice(0, 10) }}
            <span v-if="n.servingStyle" class="serve"> · {{ n.servingStyle }}</span>
            <span v-if="n.glassware" class="serve"> · {{ n.glassware }}</span>
          </div>
          <button class="del" @click="delNote(n.id)">삭제</button>
        </div>

        <div class="nrating">
          총점 <b class="s">{{ showStars(n.tasteRating) }}</b>
          &nbsp; 취향 <b class="s">{{ showStars(n.preferenceRating) }}</b>
          <span v-if="n.color != null" class="cswatch" :style="{ background: colorSwatch(n.color) }" :title="'색상 ' + n.color"></span>
        </div>

        <div class="radars">
          <div v-if="n.nose" class="rc"><div class="rctitle">향 Nose</div><RadarChart :axes="toAxisArray(n.nose, AROMA_AXES)" color="#c88a3a" /></div>
          <div v-if="n.palate" class="rc"><div class="rctitle">맛 Palate</div><RadarChart :axes="toAxisArray(n.palate, PALATE_AXES)" color="#c0392b" /></div>
          <div v-if="n.retronasal" class="rc"><div class="rctitle">비후방 후각</div><RadarChart :axes="toAxisArray(n.retronasal, AROMA_AXES)" color="#8a5a2b" /></div>
        </div>

        <div v-if="filledAromas(n.noseAromas).length" class="naroma">
          <div v-for="row in filledAromas(n.noseAromas)" :key="row.cat" class="narow">
            <span class="ncat">{{ row.cat }}</span>
            <span v-for="it in row.items" :key="it" class="tag">{{ it }}</span>
          </div>
        </div>

        <div v-if="n.characters" class="chars">
          <div v-for="c in CHARACTERS" :key="c.key" class="cbar">
            <span class="cl">{{ c.left }}</span>
            <div class="track"><div class="fill" :style="{ width: ((n.characters[c.key] ?? 0) / 5 * 100) + '%' }"></div></div>
            <span class="cr">{{ c.right }}</span>
          </div>
        </div>

        <div v-if="n.finishLength != null" class="finishbar">
          <span>피니시</span>
          <div class="track"><div class="fill" :style="{ width: (n.finishLength / 5 * 100) + '%' }"></div></div>
          <span class="fnote" v-if="n.finishNote">{{ n.finishNote }}</span>
        </div>

        <p v-if="n.noseComment" class="cmt"><b>향</b> {{ n.noseComment }}</p>
        <p v-if="n.palateComment" class="cmt"><b>맛</b> {{ n.palateComment }}</p>
        <p v-if="n.comment" class="cmt overall">{{ n.comment }}</p>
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

/* 작성 폼 */
.noteform { border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.1rem; background: var(--card); margin-bottom: 1.25rem; }
.fields { display: flex; flex-direction: column; gap: 0.8rem; }
.fields label { display: flex; flex-direction: column; gap: 0.25rem; font-size: 0.8rem; color: var(--muted); }
.req { color: #d33; }
.noteform input, .noteform textarea { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.95rem; color: var(--text); width: 100%; }
.block { border-top: 1px solid var(--border); margin-top: 1rem; padding-top: 1rem; }
.block h4 { margin: 0 0 0.5rem; color: var(--accent); }
.hint { font-size: 0.78rem; color: var(--muted); margin: 0 0 0.6rem; }
.aromalist { margin-top: 0.9rem; }
.arow { display: flex; gap: 0.6rem; padding: 0.4rem 0; border-bottom: 1px dashed var(--border); align-items: flex-start; }
.arow .axname { padding-top: 0.15rem; }
.axname { font-size: 0.85rem; min-width: 4.5em; }
.charrows { display: flex; flex-direction: column; gap: 0.5rem; }
.save { margin-top: 1rem; border: none; background: var(--accent); color: #fff; padding: 0.6rem 1.2rem; border-radius: 8px; cursor: pointer; }

/* 노트 표시 */
.note { border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.1rem; background: var(--card); margin-bottom: 0.9rem; }
.noterow { display: flex; justify-content: space-between; }
.dates { color: var(--muted); font-size: 0.85rem; }
.serve { color: var(--muted); }
.del { background: none; border: none; color: #c66; cursor: pointer; font-size: 0.8rem; }
.nrating { margin: 0.4rem 0; display: flex; align-items: center; }
.nrating .s { color: #e0a100; font-weight: 400; }
.cswatch { display: inline-block; width: 20px; height: 20px; border-radius: 4px; border: 1px solid var(--border); margin-left: 0.6rem; }
.radars { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.5rem; margin: 0.6rem 0; }
.rc { text-align: center; }
.rctitle { font-size: 0.8rem; color: var(--muted); margin-bottom: -0.5rem; }
.naroma { margin: 0.5rem 0; display: flex; flex-direction: column; gap: 0.3rem; }
.narow { display: flex; flex-wrap: wrap; gap: 0.3rem; align-items: center; }
.ncat { font-size: 0.75rem; color: var(--accent); min-width: 4.5em; }
.chars { display: flex; flex-direction: column; gap: 0.35rem; margin: 0.6rem 0; }
.cbar { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; color: var(--muted); }
.cbar .cl { min-width: 3.5em; text-align: right; }
.cbar .cr { min-width: 3.5em; }
.track { flex: 1; height: 6px; background: #eee5d8; border-radius: 4px; overflow: hidden; }
.fill { height: 100%; background: var(--accent); }
.finishbar { display: flex; align-items: center; gap: 0.5rem; font-size: 0.8rem; color: var(--muted); margin: 0.4rem 0; }
.finishbar .track { max-width: 160px; }
.fnote { color: var(--text); }
.tag { font-size: 0.75rem; background: #f0e9df; color: var(--text); border-radius: 999px; padding: 0.15rem 0.55rem; }
.cmt { margin: 0.3rem 0 0; font-size: 0.9rem; }
.cmt b { color: var(--accent); margin-right: 0.4rem; font-size: 0.8rem; }
.cmt.overall { margin-top: 0.5rem; }
.empty { color: var(--muted); }
.error { color: #d33; }
</style>
