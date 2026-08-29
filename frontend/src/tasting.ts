// 테이스팅 노트 공통 상수 (축 정의 등)

// 향 / 비후방 후각 레이더 축 (동일 축 사용)
export const AROMA_AXES = [
  "과일", "꽃/허브", "곡물/몰트", "오크/바닐라",
  "피트/스모크", "향신료", "견과/단맛", "기타",
];

// 맛 레이더 축
export const PALATE_AXES = ["단맛", "신맛", "짠맛", "쓴맛", "감칠맛", "바디"];

// 개성 (양극 슬라이더) — 0(왼쪽) ~ 5(오른쪽)
export const CHARACTERS = [
  { key: "밀도", left: "묽음", right: "오밀조밀" },
  { key: "무게", left: "가벼움", right: "무거움" },
  { key: "자극", left: "순함", right: "매움" },
  { key: "강도", left: "얕음", right: "강렬" },
  { key: "결", left: "거침", right: "부드러움" },
];

export const CATEGORY_LABEL: Record<string, string> = {
  WHISKY: "위스키", WINE: "와인", BEER: "맥주",
  SAKE: "전통주·사케", BRANDY: "브랜디", COCKTAIL: "칵테일", ETC: "기타",
};

// {축:값} 객체를 레이더 차트용 배열로
export function toAxisArray(obj: Record<string, number> | null | undefined, axes: string[]) {
  return axes.map((label) => ({ label, value: obj?.[label] ?? 0 }));
}

// 축 배열로 0 초기화된 객체 생성
export function blankScores(axes: string[]): Record<string, number> {
  return Object.fromEntries(axes.map((a) => [a, 0]));
}
