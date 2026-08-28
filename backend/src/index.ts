import express, { Request, Response, NextFunction } from "express";
import drinksRouter from "./routes/drinks";
import notesRouter from "./routes/notes";
import aromaTagsRouter from "./routes/aromaTags";

const app = express();
const PORT = 3000;

// 요청 본문(JSON)을 파싱해서 req.body 로 쓰게 해주는 미들웨어
app.use(express.json());

// 헬스체크
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// 술 API 라우트 (/drinks 로 시작하는 요청은 drinksRouter가 처리)
app.use("/drinks", drinksRouter);

// 노트 API 라우트 (/notes 로 시작하는 요청은 notesRouter가 처리)
app.use("/notes", notesRouter);

// 향 태그 목록 API
app.use("/aroma-tags", aromaTagsRouter);

// 에러 핸들러: 라우트에서 던진 에러를 JSON으로 응답 (맨 마지막에 위치)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "서버 오류", detail: String(err?.message ?? err) });
});

app.listen(PORT, () => {
  console.log(`Sip & Breathe API running on http://localhost:${PORT}`);
});
