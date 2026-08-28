// 향 태그 시드 — 향태그_목록.md 기반. DB의 aroma_tag 표에 기본 향 태그를 채운다.
// 실행: npx tsx prisma/seed.ts
import bcrypt from "bcryptjs";
import { prisma } from "../src/prisma";

// 그룹(대분류) → 향 태그들
const AROMA_TAGS: Record<string, string[]> = {
  "시트러스": ["레몬", "라임", "오렌지", "자몽", "귤"],
  "핵과일·사과배": ["사과", "배", "복숭아", "살구", "자두", "체리"],
  "열대과일": ["파인애플", "망고", "바나나", "리치", "패션프루트", "멜론"],
  "베리": ["딸기", "라즈베리", "블루베리", "블랙베리", "블랙커런트"],
  "건과일": ["건포도", "무화과", "대추야자", "프룬", "오렌지필"],
  "꽃": ["장미", "제비꽃", "라벤더", "엘더플라워", "아카시아"],
  "곡물·빵": ["몰트", "곡물", "빵", "비스킷", "시리얼", "누룩", "쌀"],
  "오크·나무": ["오크", "바닐라", "코코넛", "삼나무", "백단"],
  "스파이스": ["후추", "계피", "정향", "육두구", "생강", "아니스", "팔각"],
  "허브·풀": ["민트", "풀향", "건초", "솔", "유칼립투스", "세이지"],
  "단맛·디저트": ["카라멜", "토피", "꿀", "메이플", "초콜릿", "흑설탕", "캔디"],
  "견과·고소": ["아몬드", "호두", "헤이즐넛", "커피", "코코아", "볶은 곡물"],
  "스모키·훈연": ["피트", "훈연", "탄내", "가죽", "담뱃잎", "타르"],
  "크림·유제품": ["버터", "크림", "바닐라크림", "요거트"],
  "홉": ["솔향 홉", "시트러스 홉", "열대과일 홉", "풀향 홉", "송진"],
  "미네랄·기타": ["미네랄", "부싯돌", "소금", "흙내음", "이스트", "젖산"],
};

async function main() {
  // 1) 향 태그
  const data = Object.entries(AROMA_TAGS).flatMap(([group, names]) =>
    names.map((name) => ({ name, group }))
  );
  const result = await prisma.aromaTag.createMany({
    data,
    skipDuplicates: true, // 이미 있는 태그는 건너뜀 (다시 실행해도 안전)
  });
  console.log(`향 태그 시드 완료: ${result.count}개 삽입 (전체 후보 ${data.length}개)`);

  // 2) 개발용 사용자 (로그인 테스트용: dev@local / devpass)
  const devHash = await bcrypt.hash("devpass", 10);
  const devUser = await prisma.user.upsert({
    where: { loginId: "dev@local" },
    update: { passwordHash: devHash },
    create: { loginId: "dev@local", passwordHash: devHash, nickname: "개발용" },
  });
  console.log(`개발용 사용자 준비 완료: id=${devUser.id} (dev@local / devpass)`);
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
