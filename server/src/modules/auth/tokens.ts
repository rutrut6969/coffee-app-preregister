// src/modules/auth/tokens.ts
import jwt, { Secret } from "jsonwebtoken";

type Payload = { uid: string; v: number };

// parse env like "15m", "7d", "3600" -> seconds
function parseTtl(s?: string): number | undefined {
  if (!s) return undefined;
  const num = Number(s);
  if (!Number.isNaN(num)) return num; // already seconds
  const m = s.match(/^(\d+)([smhd])$/i);
  if (!m) return undefined;
  const n = Number(m[1]);
  const unit = m[2].toLowerCase();
  const mult =
    unit === "s" ? 1 : unit === "m" ? 60 : unit === "h" ? 3600 : 86400;
  return n * mult;
}

const ACCESS_SECRET: Secret = process.env.JWT_ACCESS_SECRET as string;
const REFRESH_SECRET: Secret = process.env.JWT_REFRESH_SECRET as string;

const ACCESS_EXPIRES = parseTtl(process.env.ACCESS_TOKEN_TTL) ?? 15 * 60; // 15m
const REFRESH_EXPIRES = parseTtl(process.env.REFRESH_TOKEN_TTL) ?? 7 * 86400; // 7d

export function signAccess(uid: string, v: number) {
  return jwt.sign({ uid, v } as Payload, ACCESS_SECRET, {
    expiresIn: ACCESS_EXPIRES,
  });
}

export function signRefresh(uid: string, v: number) {
  return jwt.sign({ uid, v } as Payload, REFRESH_SECRET, {
    expiresIn: REFRESH_EXPIRES,
  });
}

export function verifyAccess(token: string): Payload {
  return jwt.verify(token, ACCESS_SECRET) as Payload;
}

export function verifyRefresh(token: string): Payload {
  return jwt.verify(token, REFRESH_SECRET) as Payload;
}
