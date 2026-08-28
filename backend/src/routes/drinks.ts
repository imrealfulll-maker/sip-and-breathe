// 술(drink) CRUD 라우트. 스프링의 @RestController + 서비스 역할을 한 파일에 담음.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

// 임시 사용자 — P4 인증 붙기 전까지 이 사용자 소유로 저장한다. (seed에서 생성)
const DEV_USER_ID = 1;

// 허용되는 술 종류 (schema.prisma의 enum DrinkCategory와 동일)
const CATEGORIES = ["WHISKY", "WINE", "BEER", "SAKE", "BRANDY", "COCKTAIL", "ETC"];

// 목록 조회: GET /drinks
router.get("/", async (req: Request, res: Response) => {
  const drinks = await prisma.drink.findMany({
    where: { userId: DEV_USER_ID },
    orderBy: { createdAt: "desc" },
  });
  res.json(drinks);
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
