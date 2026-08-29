// 테이스팅 노트(tasting_note) CRUD 라우트.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

async function findOwnedDrink(drinkId: number, userId: number) {
  return prisma.drink.findFirst({ where: { id: drinkId, userId } });
}

// req.body에서 노트에 허용된 필드만 뽑아낸다 (임의 필드 주입 방지)
function pickNoteFields(body: any) {
  const {
    tastedAt, place, companions, servingStyle, glassware, foodPairing,
    color, nose, noseAromas, noseComment, palate, palateComment, retronasal, characters,
    finishLength, finishNote,
    tasteRating, preferenceRating, comment, wouldRepeat, photoUrl,
  } = body ?? {};
  return {
    tastedAt: tastedAt ? new Date(tastedAt) : undefined,
    place, companions, servingStyle, glassware, foodPairing,
    color, nose, noseAromas, noseComment, palate, palateComment, retronasal, characters,
    finishLength, finishNote,
    tasteRating, preferenceRating, comment, wouldRepeat, photoUrl,
  };
}

// 생성: POST /notes  (body에 drinkId 포함)
router.post("/", async (req: Request, res: Response) => {
  const { drinkId } = req.body ?? {};
  const fields = pickNoteFields(req.body);

  if (!drinkId) return res.status(400).json({ message: "drinkId는 필수입니다" });
  if (fields.tasteRating == null || fields.preferenceRating == null) {
    return res.status(400).json({ message: "tasteRating, preferenceRating은 필수입니다" });
  }

  const drink = await findOwnedDrink(Number(drinkId), req.userId!);
  if (!drink) return res.status(404).json({ message: "술을 찾을 수 없습니다" });

  const note = await prisma.tastingNote.create({
    data: { drinkId: Number(drinkId), ...fields },
  });
  res.status(201).json(note);
});

// 노트 목록(몰아보기): GET /notes
//   필터: ?drinkId=1  ?category=WHISKY  ?minTasteRating=4  ?minPreferenceRating=4  ?q=스모키
//   정렬: ?sort=recent(기본) | taste | preference
router.get("/", async (req: Request, res: Response) => {
  const { drinkId, category, minTasteRating, minPreferenceRating, q, sort } = req.query;

  const drinkFilter: any = { userId: req.userId! };
  if (category) drinkFilter.category = category;

  const where: any = { drink: drinkFilter };
  if (drinkId) where.drinkId = Number(drinkId);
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

  const notes = await prisma.tastingNote.findMany({ where, orderBy, include: { drink: true } });
  res.json(notes);
});

// 단건 조회: GET /notes/:id
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const note = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: req.userId! } },
    include: { drink: true },
  });
  if (!note) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });
  res.json(note);
});

// 수정: PUT /notes/:id
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: req.userId! } },
  });
  if (!existing) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });

  const note = await prisma.tastingNote.update({
    where: { id },
    data: pickNoteFields(req.body),
  });
  res.json(note);
});

// 삭제: DELETE /notes/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.tastingNote.findFirst({
    where: { id, drink: { userId: req.userId! } },
  });
  if (!existing) return res.status(404).json({ message: "노트를 찾을 수 없습니다" });

  await prisma.tastingNote.delete({ where: { id } });
  res.status(204).send();
});

export default router;
