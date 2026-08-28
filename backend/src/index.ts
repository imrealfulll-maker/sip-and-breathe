import express, { Request, Response } from "express";

const app = express();
const PORT = 3000;

// 헬스체크: 서버가 살아있는지 확인하는 주소
app.get("/health", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

app.listen(PORT, () => {
  console.log(`Sip & Breathe API running on http://localhost:${PORT}`);
});
