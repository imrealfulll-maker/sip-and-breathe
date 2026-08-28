// Express의 Request 타입을 확장해서, 인증 미들웨어가 넣어주는 userId를 쓸 수 있게 한다.
declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export {};
