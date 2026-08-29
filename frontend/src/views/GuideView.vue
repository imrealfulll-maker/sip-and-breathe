<script setup lang="ts">
// 입문자 가이드 — 정적 콘텐츠 (주류 분류법 + 테이스팅 방법)
</script>

<template>
  <section class="guide">
    <h2>입문자 가이드</h2>

    <h3>1. 주류는 어떻게 나뉘나</h3>
    <ul>
      <li><b>양조주</b> — 발효만 한 술. 도수 낮음. 예: 와인, 맥주, 막걸리·사케</li>
      <li><b>증류주</b> — 양조주를 증류해 도수를 높인 술. 예: 위스키, 브랜디, 소주, 보드카</li>
      <li><b>혼성주</b> — 술에 향·당 등을 더한 술. 예: 리큐르, 칵테일</li>
    </ul>

    <h3>2. 테이스팅 4단계</h3>
    <ol>
      <li><b>외관(Appearance)</b> — 색과 투명도를 본다. (숙성·종류의 단서)</li>
      <li><b>향(Nose)</b> — 코를 잔에 가까이. 과일·꽃·오크·스파이스 등 어떤 향이 나는지.</li>
      <li><b>맛(Palate)</b> — 한 모금 머금고 굴린다. 단맛·신맛·쓴맛, 바디감(가벼움~묵직).</li>
      <li><b>피니시(Finish)</b> — 삼킨 뒤 남는 여운의 길이와 뒷맛.</li>
    </ol>

    <h3>3. 꿀팁</h3>
    <ul>
      <li>정답은 없다 — <b>느낀 대로</b> 기록하는 게 실력이 된다.</li>
      <li>향을 맡을 땐 <b>입을 살짝 벌리고</b> 코로 들이쉬면 더 잘 느껴진다.</li>
      <li>독한 술은 <b>물 몇 방울</b>을 더하면 향이 열린다.</li>
      <li>같은 술도 <b>여러 번 기록</b>하면 그날그날 다른 인상을 비교할 수 있다.</li>
    </ul>
  </section>
</template>

<style scoped>
.guide { max-width: 640px; }
h3 { margin-top: 1.5rem; }
ul, ol { line-height: 1.8; color: var(--text); }
li b { color: var(--accent); }
</style>
