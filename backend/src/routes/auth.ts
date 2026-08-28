// 인증 라우트 — 회원가입/로그인. 비밀번호는 bcrypt로 해시 저장, 로그인 성공 시 JWT 발급.
import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";

const router = Router();

// 회원가입: POST /auth/register
router.post("/register", async (req: Request, res: Response) => {
  const { loginId, password, nickname } = req.body ?? {};
  if (!loginId || !password) {
    return res.status(400).json({ message: "loginId, password는 필수입니다" });
  }

  const exists = await prisma.user.findUnique({ where: { loginId } });
  if (exists) return res.status(409).json({ message: "이미 사용 중인 아이디입니다" });

  const passwordHash = await bcrypt.hash(password, 10); // 평문 대신 해시 저장
  const user = await prisma.user.create({ data: { loginId, passwordHash, nickname } });

  // 비밀번호 해시는 응답에서 제외
  res.status(201).json({ id: user.id, loginId: user.loginId, nickname: user.nickname });
});

// 로그인: POST /auth/login → JWT 토큰 발급
router.post("/login", async (req: Request, res: Response) => {
  const { loginId, password } = req.body ?? {};
  if (!loginId || !password) {
    return res.status(400).json({ message: "loginId, password는 필수입니다" });
  }

  const user = await prisma.user.findUnique({ where: { loginId } });
  // 아이디 없음/비번 틀림을 구분하지 않음(보안상)
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ message: "아이디 또는 비밀번호가 올바르지 않습니다" });
  }

  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, { expiresIn: "7d" });
  res.json({ token, user: { id: user.id, loginId: user.loginId, nickname: user.nickname } });
});

export default router;
