// 공용 Prisma 클라이언트 — 앱·시드 등 어디서든 이걸 import 해서 DB에 접근.
// Prisma 7은 드라이버 어댑터를 통해 연결한다(여기선 MySQL용 mariadb 어댑터).
import "dotenv/config"; // .env의 DATABASE_URL 로드
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "./generated/prisma/client";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);

export const prisma = new PrismaClient({ adapter });
