import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import drinksRouter from "./routes/drinks";
import notesRouter from "./routes/notes";
import aromaTagsRouter from "./routes/aromaTags";
import authRouter from "./routes/auth";
import wishlistRouter from "./routes/wishlist";
import { requireAuth } from "./middleware/auth";

const app = express();
const PORT = Number(process.env.PORT) || 4000; // 3000은 다른 앱이 쓸 수 있어 4000 기본

// 프론트(Vite dev, 5173)에서의 요청 허용 (CORS)
app.use(cors({ origin: "http://localhost:5173" }));

// 요청 본문(JSON)을 파싱해서 req.body 로 쓰게 해주는 미들웨어
app.use(express.json());

// 헬스체크
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

// 인증 API (회원가입·로그인) — 공개
app.use("/auth", authRouter);

// 향 태그 목록 API — 공개(참조 데이터)
app.use("/aroma-tags", aromaTagsRouter);

// 아래는 로그인 필요(requireAuth) — 토큰으로 사용자 식별 후 처리
app.use("/drinks", requireAuth, drinksRouter);
app.use("/notes", requireAuth, notesRouter);
app.use("/wishlist", requireAuth, wishlistRouter);

// 에러 핸들러: 라우트에서 던진 에러를 JSON으로 응답 (맨 마지막에 위치)
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "서버 오류", detail: String(err?.message ?? err) });
});

app.listen(PORT, () => {
  console.log(`Sip & Breathe API running on http://localhost:${PORT}`);
});
