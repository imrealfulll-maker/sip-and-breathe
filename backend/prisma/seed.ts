// 시드 — 프리셋 향 태그(8개 카테고리) + 통일 테스트 계정.
// 실행: npx tsx prisma/seed.ts
import bcrypt from "bcryptjs";
import { prisma } from "../src/prisma";

// 카테고리(레이더 축과 동일) → 구체적 향 프리셋. 노트에서 카테고리별로 골라 쓴다.
const AROMA_TAGS: Record<string, string[]> = {
  "과일": [
    "레몬", "라임", "오렌지", "자몽", "귤",
    "사과", "배", "복숭아", "살구", "자두", "체리",
    "파인애플", "망고", "바나나", "리치", "패션프루트", "멜론",
    "딸기", "라즈베리", "블루베리", "블랙베리", "블랙커런트",
    "건포도", "무화과", "대추야자", "프룬", "오렌지필",
  ],
  "꽃/허브": ["장미", "제비꽃", "라벤더", "엘더플라워", "아카시아", "민트", "풀향", "건초", "솔", "유칼립투스", "세이지"],
  "곡물/몰트": ["몰트", "곡물", "빵", "비스킷", "시리얼", "누룩", "쌀"],
  "오크/바닐라": ["오크", "바닐라", "코코넛", "삼나무", "백단"],
  "피트/스모크": ["피트", "훈연", "탄내", "가죽", "담뱃잎", "타르"],
  "향신료": ["후추", "계피", "정향", "육두구", "생강", "아니스", "팔각"],
  "견과/단맛": ["아몬드", "호두", "헤이즐넛", "커피", "코코아", "볶은 곡물", "카라멜", "토피", "꿀", "메이플", "초콜릿", "흑설탕", "캔디"],
  "기타": ["버터", "크림", "바닐라크림", "요거트", "솔향 홉", "시트러스 홉", "열대과일 홉", "풀향 홉", "송진", "미네랄", "부싯돌", "소금", "흙내음", "이스트", "젖산"],
};

async function main() {
  // 1) 향 태그 프리셋 — 이름 기준 upsert(그룹 갱신). 다시 실행해도 안전.
  let count = 0;
  for (const [group, names] of Object.entries(AROMA_TAGS)) {
    for (const name of names) {
      await prisma.aromaTag.upsert({
        where: { name },
        update: { group },
        create: { name, group },
      });
      count++;
    }
  }
  console.log(`향 태그 프리셋 준비 완료: ${count}개 (8개 카테고리)`);

  // 2) 통일 테스트 계정: test@test.com / qwer1234! (모든 프로젝트 공통 규칙)
  const hash = await bcrypt.hash("qwer1234!", 10);
  const legacy = await prisma.user.findUnique({ where: { loginId: "dev@local" } });
  let user;
  if (legacy) {
    user = await prisma.user.update({
      where: { id: legacy.id },
      data: { loginId: "test@test.com", passwordHash: hash, nickname: "테스트" },
    });
  } else {
    user = await prisma.user.upsert({
      where: { loginId: "test@test.com" },
      update: { passwordHash: hash },
      create: { loginId: "test@test.com", passwordHash: hash, nickname: "테스트" },
    });
  }
  console.log(`테스트 계정 준비 완료: id=${user.id} (test@test.com / qwer1234!)`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
