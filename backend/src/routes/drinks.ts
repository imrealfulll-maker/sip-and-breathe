// 술(drink) CRUD 라우트. 스프링의 @RestController + 서비스 역할을 한 파일에 담음.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

// 임시 사용자 — P4 인증 붙기 전까지 이 사용자 소유로 저장한다. (seed에서 생성)
const DEV_USER_ID = 1;

// 허용되는 술 종류 (schema.prisma의 enum DrinkCategory와 동일)
const CATEGORIES = ["WHISKY", "WINE", "BEER", "SAKE", "BRANDY", "COCKTAIL", "ETC"];

// 목록 조회(몰아보기): GET /drinks
//   필터: ?category=WHISKY  ?q=글렌  ?minAbv=40  ?maxAbv=50
//   정렬: ?sort=recent(기본) | name
//   응답: 각 술에 noteCount(노트 수) + 평균 별점 포함
router.get("/", async (req: Request, res: Response) => {
  const { category, q, minAbv, maxAbv, sort } = req.query;

  if (category && !CATEGORIES.includes(String(category))) {
    return res.status(400).json({ message: `category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다` });
  }

  // 동적 필터 조건 조립
  const where: any = { userId: DEV_USER_ID };
  if (category) where.category = category;
  if (q) where.name = { contains: String(q) };
  if (minAbv || maxAbv) {
    where.abv = {
      ...(minAbv ? { gte: Number(minAbv) } : {}),
      ...(maxAbv ? { lte: Number(maxAbv) } : {}),
    };
  }

  const orderBy = sort === "name" ? { name: "asc" as const } : { createdAt: "desc" as const };

  const drinks = await prisma.drink.findMany({
    where,
    orderBy,
    include: { _count: { select: { notes: true } } }, // 술별 노트 개수
  });

  // 술별 평균 별점(맛/취향)을 groupBy 집계로 구해 병합
  const ids = drinks.map((d) => d.id);
  const aggs = ids.length
    ? await prisma.tastingNote.groupBy({
        by: ["drinkId"],
        where: { drinkId: { in: ids } },
        _avg: { tasteRating: true, preferenceRating: true },
      })
    : [];
  const aggMap = new Map(aggs.map((a) => [a.drinkId, a._avg]));

  const result = drinks.map(({ _count, ...d }) => ({
    ...d,
    noteCount: _count.notes,
    avgTasteRating: aggMap.get(d.id)?.tasteRating ?? null,
    avgPreferenceRating: aggMap.get(d.id)?.preferenceRating ?? null,
  }));

  res.json(result);
});

// 단건 조회: GET /drinks/:id
router.get("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const drink = await prisma.drink.findFirst({ where: { id, userId: DEV_USER_ID } });
  if (!drink) return res.status(404).json({ message: "술을 찾을 수 없습니다" });
  res.json(drink);
});

// 생성: POST /drinks
router.post("/", async (req: Request, res: Response) => {
  const { name, category, style, brand, abv, origin, vintage, price } = req.body ?? {};

  // 최소 검증 (필수: name, category)
  if (!name || !category) {
    return res.status(400).json({ message: "name, category는 필수입니다" });
  }
  if (!CATEGORIES.includes(category)) {
    return res.status(400).json({ message: `category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다` });
  }

  const drink = await prisma.drink.create({
    data: { userId: DEV_USER_ID, name, category, style, brand, abv, origin, vintage, price },
  });
  res.status(201).json(drink);
});

// 수정: PUT /drinks/:id
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.drink.findFirst({ where: { id, userId: DEV_USER_ID } });
  if (!existing) return res.status(404).json({ message: "술을 찾을 수 없습니다" });

  const { name, category, style, brand, abv, origin, vintage, price } = req.body ?? {};
  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: `category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다` });
  }

  const drink = await prisma.drink.update({
    where: { id },
    data: { name, category, style, brand, abv, origin, vintage, price },
  });
  res.json(drink);
});

// 삭제: DELETE /drinks/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.drink.findFirst({ where: { id, userId: DEV_USER_ID } });
  if (!existing) return res.status(404).json({ message: "술을 찾을 수 없습니다" });

  await prisma.drink.delete({ where: { id } });
  res.status(204).send();
});

export default router;
