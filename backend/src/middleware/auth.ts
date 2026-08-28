// 인증 미들웨어 — Authorization: Bearer <token> 헤더의 JWT를 검증하고 req.userId를 채운다.
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "로그인이 필요합니다" });
  }

  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number };
    req.userId = payload.userId; // 이후 라우트에서 req.userId 로 현재 사용자 식별
    next();
  } catch {
    return res.status(401).json({ message: "유효하지 않은 토큰입니다" });
  }
}
