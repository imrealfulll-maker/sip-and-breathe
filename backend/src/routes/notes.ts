// 테이스팅 노트(tasting_note) CRUD 라우트 + 향 태그(M:N) 연결.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();
const DEV_USER_ID = 1; // 임시 사용자 (P4 인증 전까지)

// 노트 조회 시 향 태그까지 함께 가져오는 옵션 (재사용)
const withAromas = {
  aromas: { include: { aromaTag: true } },
} as const;

// 해당 술이 현재 사용자 소유인지 확인
async function findOwnedDrink(drinkId: number) {
  return prisma.drink.findFirst({ where: { id: drinkId, userId: DEV_USER_ID } });
}

// req.body에서 노트에 허용된 필드만 뽑아낸다 (임의 필드 주입 방지)
function pickNoteFields(body: any) {
  const {
    tastedAt, place, companions, servingStyle, foodPairing,
    appearanceColor, appearanceClarity, aromaIntensity,
    body: bodyScore, sweetness, acidity, bitterness,
    finishLength, finishNote,
    tasteRating, preferenceRating, comment, wouldRepeat, photoUrl,
  } = body ?? {};
  return {
    tastedAt: tastedAt ? new Date(tastedAt) : undefined,
    place, companions, servingStyle, foodPairing,
    appearanceColor, appearanceClarity, aromaIntensity,
    body: bodyScore, sweetness, acidity, bitterness,
    finishLength, finishNote,
    tasteRating, preferenceRating, comment, wouldRepeat, photoUrl,
  };
}

// 생성: POST /notes  (body에 drinkId, aromaTagIds[] 포함)
router.post("/", async (req: Request, res: Response) => {
  const { drinkId, aromaTagIds } = req.body ?? {};
  const fields = pickNoteFields(req.body);

  if (!drinkId) return res.status(400).json({ message: "drinkId는 필수입니다" });
  if (fields.tasteRating == null || fields.preferenceRating == null) {
    return res.status(400).json({ message: "tasteRating, preferenceRating은 필수입니다" });
  }

  const drink = await findOwnedDrink(Number(drinkId));
  if (!drink) return res.status(404).json({ message: "술을 찾을 수 없습니다" });

  const note = await prisma.tastingNote.create({
    data: {
      drinkId: Number(drinkId),
      ...fields,
      aromas: Array.isArray(aromaTagIds) && aromaTagIds.length
        ? { create: aromaTagIds.map((aromaTagId: number) => ({ aromaTagId })) }
        : undefined,
    },
    include: withAromas,
  });
  res.status(201).json(note);
});

// 노트 목록(몰아보기): GET /notes
//   필터: ?drinkId=1  ?category=WHISKY  ?aromaTagId=71  ?minTasteRating=4  ?minPreferenceRating=4  ?q=스모키
//   정렬: ?sort=recent(기본) | taste | preference
router.get("/", async (req: Request, res: Response) => {
  const { drinkId, category, aromaTagId, minTasteRating, minPreferenceRating, q, sort } = req.query;

  // 소유권(항상) + 카테고리 필터는 drink 관계 조건으로
  const drinkFilter: any = { userId: DEV_USER_ID };
  if (category) drinkFilter.category = category;

  const where: any = { drink: drinkFilter };
  if (drinkId) where.drinkId = Number(drinkId);
  if (aromaTagId) where.aromas = { some: { aromaTagId: Number(aromaTagId) } }; // 이 향을 가진 노트
  if (minTasteRating) where.tasteRating = { gte: Number(minTasteRating) };
  if (minPreferenceRating) where.preferenceRating = { gte: Number(minPreferenceRating) };
  if (q) {
    where.OR = [
      { comment: { contains: String(q) } },
      { drink: { name: { contains: String(q) } } },
    ];
  }

  const orderBy =
    sort === "taste" ? { tasteRating: "desc" as const }
    : sort === "preference" ? { preferenceRating: "desc" as const }
    : { tastedAt: "desc" as const };

  const notes = await prisma.tastingNote.findMany({
    where,
    orderBy,
    include: { ...withAromas, drink: true },
  });
  res.json(notes);
});

// 단건 조회: GET /notes/:id
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const note = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: DEV_USER_ID } },
    include: { ...withAromas, drink: true },
  });
  if (!note) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });
  res.json(note);
});

// 수정: PUT /notes/:id  (aromaTagIds 주면 향 태그 전체 교체)
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: DEV_USER_ID } },
  });
  if (!existing) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });

  const { aromaTagIds } = req.body ?? {};
  const fields = pickNoteFields(req.body);

  const note = await prisma.tastingNote.update({
    where: { id },
    data: {
      ...fields,
      // aromaTagIds가 배열로 오면: 기존 연결 모두 삭제 후 새로 생성 (전체 교체)
      ...(Array.isArray(aromaTagIds)
        ? {
            aromas: {
              deleteMany: {},
              create: aromaTagIds.map((aromaTagId: number) => ({ aromaTagId })),
            },
          }
        : {}),
    },
    include: withAromas,
  });
  res.json(note);
});

// 삭제: DELETE /notes/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: DEV_USER_ID } },
  });
  if (!existing) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });

  await prisma.tastingNote.delete({ where: { id } });
  res.status(204).send();
});

export default router;
