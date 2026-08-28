// 위시리스트(마셔보고 싶은 술) CRUD — 사용자별. requireAuth 뒤에 마운트되어 req.userId 사용.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

const CATEGORIES = ["WHISKY", "WINE", "BEER", "SAKE", "BRANDY", "COCKTAIL", "ETC"];

// 목록: GET /wishlist
router.get("/", async (req: Request, res: Response) => {
  const items = await prisma.wishlistItem.findMany({
    where: { userId: req.userId! },
    orderBy: { createdAt: "desc" },
  });
  res.json(items);
});

// 추가: POST /wishlist
router.post("/", async (req: Request, res: Response) => {
  const { name, category, memo } = req.body ?? {};
  if (!name) return res.status(400).json({ message: "name은 필수입니다" });
  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: `category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다` });
  }

  const item = await prisma.wishlistItem.create({
    data: { userId: req.userId!, name, category, memo },
  });
  res.status(201).json(item);
});

// 수정: PUT /wishlist/:id
router.put("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.wishlistItem.findFirst({ where: { id, userId: req.userId! } });
  if (!existing) return res.status(404).json({ message: "위시리스트 항목을 찾을 수 없습니다" });

  const { name, category, memo } = req.body ?? {};
  if (category && !CATEGORIES.includes(category)) {
    return res.status(400).json({ message: `category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다` });
  }

  const item = await prisma.wishlistItem.update({ where: { id }, data: { name, category, memo } });
  res.json(item);
});

// 삭제: DELETE /wishlist/:id
router.delete("/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = await prisma.wishlistItem.findFirst({ where: { id, userId: req.userId! } });
  if (!existing) return res.status(404).json({ message: "위시리스트 항목을 찾을 수 없습니다" });

  await prisma.wishlistItem.delete({ where: { id } });
  res.status(204).send();
});

export default router;
