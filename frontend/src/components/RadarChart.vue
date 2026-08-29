<script setup lang="ts">
// 레이더(거미줄) 차트 — 축별 값(0~max)을 다각형으로 표시. 표시 전용.
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    axes: { label: string; value: number }[];
    max?: number;
    color?: string;
  }>(),
  { max: 5, color: "#a86b32" }
);

const C = 100;
const R = 66;
const n = computed(() => props.axes.length);

function angle(i: number) {
  return (-90 + (i * 360) / n.value) * (Math.PI / 180);
}
function pt(i: number, r: number): [number, number] {
  return [C + r * Math.cos(angle(i)), C + r * Math.sin(angle(i))];
}

const rings = [0.25, 0.5, 0.75, 1];
const ringPolys = computed(() =>
  rings.map((f) => props.axes.map((_, i) => pt(i, R * f).join(",")).join(" "))
);
const axisEnds = computed(() => props.axes.map((_, i) => pt(i, R)));
const valuePoly = computed(() =>
  props.axes
    .map((a, i) => pt(i, R * (Math.max(0, Math.min(props.max, a.value)) / props.max)).join(","))
    .join(" ")
);
const labels = computed(() =>
  props.axes.map((a, i) => {
    const [x, y] = pt(i, R + 16);
    return { x, y, label: a.label };
  })
);
</script>

<template>
  <svg viewBox="0 0 200 200" class="radar">
    <polygon v-for="(rp, idx) in ringPolys" :key="'r' + idx" :points="rp" class="ring" />
    <line v-for="(p, i) in axisEnds" :key="'a' + i" :x1="C" :y1="C" :x2="p[0]" :y2="p[1]" class="axis" />
    <polygon :points="valuePoly" :fill="color" fill-opacity="0.35" :stroke="color" stroke-width="1.5" />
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
.radar { width: 100%; max-width: 240px; height: auto; display: block; margin: 0 auto; }
.ring { fill: none; stroke: #e7e1d8; stroke-width: 1; }
.axis { stroke: #e7e1d8; stroke-width: 1; }
.lab { font-size: 9px; fill: #8a8378; }
</style>
