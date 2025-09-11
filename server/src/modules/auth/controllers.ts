import bcrypt from "bcrypt";
import { prisma } from "../../db/prisma";
import { signAccess, signRefresh, verifyRefresh } from "./tokens";
import { setAuthCookies, clearAuthCookies } from "./cookies";
import { Request, Response } from "express";

export async function login(req: Request, res: Response) {
  const { emailOrUsername, password } = (req as any).input;
  const where = emailOrUsername.includes("@")
    ? { email: emailOrUsername.toLowerCase() }
    : { username: emailOrUsername };

  const user = await prisma.preRegistrationUser.findUnique({
    where,
    select: { id: true, passwordHash: true, authTokenVersion: true },
  });
  if (!user) return res.status(401).json({ error: "invalid_credentials" });
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ error: "invalid_credentials" });

  const access = signAccess(user.id, user.authTokenVersion);
  const refresh = signRefresh(user.id, user.authTokenVersion);
  await prisma.preRegistrationUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  setAuthCookies(res, access, refresh);
  res.json({ ok: true });
}

export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refresh_token;
  if (!token) return res.status(401).json({ error: "unauthorized" });
  try {
    const { uid, v } = verifyRefresh(token);
    const u = await prisma.preRegistrationUser.findUnique({
      where: { id: uid },
      select: { authTokenVersion: true },
    });
    if (!u || u.authTokenVersion !== v)
      return res.status(401).json({ error: "unauthorized" });
    setAuthCookies(res, signAccess(uid, v), signRefresh(uid, v));
    res.json({ ok: true });
  } catch {
    res.status(401).json({ error: "unauthorized" });
  }
}

export async function me(req: Request, res: Response) {
  const uid = (req as any).user.id;
  const me = await prisma.preRegistrationUser.findUnique({
    where: { id: uid },
    select: { id: true, email: true, username: true, emailVerifiedAt: true },
  });
  res.json({ me });
}

export async function logout(req: Request, res: Response) {
  const uid = (req as any).user?.id;
  if (uid) {
    await prisma.preRegistrationUser.update({
      where: { id: uid },
      data: { authTokenVersion: { increment: 1 } },
    });
  }
  clearAuthCookies(res);
  res.json({ ok: true });
}

// forgotPassword / resetPassword follow same hashed-token pattern as email verify.
// Put them here too when you’re ready.
