<script setup lang="ts">
// 클릭으로 입력하는 레이더 — 각 축의 점(1~5)을 눌러 강도를 정하면 폴리곤이 채워짐. v-model(Record<축,값>).
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    axes: string[];
    modelValue: Record<string, number>;
    max?: number;
    color?: string;
  }>(),
  { max: 5, color: "#a86b32" }
);
const emit = defineEmits<{ (e: "update:modelValue", v: Record<string, number>): void }>();

const C = 100;
const R = 66;
const n = computed(() => props.axes.length);

function angle(i: number) {
  return (-90 + (i * 360) / n.value) * (Math.PI / 180);
}
function pt(i: number, r: number): [number, number] {
  return [C + r * Math.cos(angle(i)), C + r * Math.sin(angle(i))];
}

const rings = computed(() => Array.from({ length: props.max }, (_, i) => i + 1));
const ringPolys = computed(() =>
  rings.value.map((L) => props.axes.map((_, i) => pt(i, (R * L) / props.max).join(",")).join(" "))
);
const axisEnds = computed(() => props.axes.map((_, i) => pt(i, R)));
const valuePoly = computed(() =>
  props.axes.map((a, i) => pt(i, (R * (props.modelValue[a] ?? 0)) / props.max).join(",")).join(" ")
);
const labels = computed(() =>
  props.axes.map((a, i) => {
    const [x, y] = pt(i, R + 16);
    return { x, y, label: a };
  })
);
const dots = computed(() => {
  const arr: { x: number; y: number; axis: string; level: number; on: boolean }[] = [];
  props.axes.forEach((a, i) => {
    for (let L = 1; L <= props.max; L++) {
      const [x, y] = pt(i, (R * L) / props.max);
      arr.push({ x, y, axis: a, level: L, on: (props.modelValue[a] ?? 0) >= L });
    }
  });
  return arr;
});

function setDot(axis: string, level: number) {
  const cur = props.modelValue[axis] ?? 0;
  emit("update:modelValue", { ...props.modelValue, [axis]: cur === level ? level - 1 : level });
}
</script>

<template>
  <svg viewBox="0 0 200 200" class="radar">
    <polygon v-for="(rp, idx) in ringPolys" :key="'r' + idx" :points="rp" class="ring" />
    <line v-for="(p, i) in axisEnds" :key="'a' + i" :x1="C" :y1="C" :x2="p[0]" :y2="p[1]" class="axis" />
    <polygon :points="valuePoly" :fill="color" fill-opacity="0.3" :stroke="color" stroke-width="1.5" />
    <g v-for="(d, idx) in dots" :key="'d' + idx" @click="setDot(d.axis, d.level)" class="hit">
      <circle :cx="d.x" :cy="d.y" r="9" fill="transparent" />
      <circle :cx="d.x" :cy="d.y" r="4" class="dot" :style="d.on ? { fill: color, stroke: color } : {}" />
    </g>
    <text
      v-for="(l, i) in labels"
      :key="'t' + i"
      :x="l.x"
      :y="l.y"
      class="lab"
      text-anchor="middle"
      dominant-baseline="middle"
    >{{ l.label }}</text>
  </svg>
</template>

<style scoped>
.radar { width: 100%; max-width: 300px; height: auto; display: block; margin: 0 auto; touch-action: manipulation; }
.ring { fill: none; stroke: #e7e1d8; stroke-width: 1; }
.axis { stroke: #e7e1d8; stroke-width: 1; }
.dot { fill: #fff; stroke: #d6cfc4; stroke-width: 1; }
.hit { cursor: pointer; }
.lab { font-size: 9px; fill: #8a8378; }
</style>
