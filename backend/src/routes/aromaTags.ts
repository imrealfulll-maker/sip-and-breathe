// 향 태그 목록 라우트 — 프론트의 태그 선택/필터 UI에서 사용.
import { Router, Request, Response } from "express";
import { prisma } from "../prisma";

const router = Router();

// 전체 향 태그: GET /aroma-tags  (그룹 → 이름 순)
router.get("/", async (req: Request, res: Response) => {
  const tags = await prisma.aromaTag.findMany({
    orderBy: [{ group: "asc" }, { id: "asc" }],
  });
  res.json(tags);
});

export default router;
