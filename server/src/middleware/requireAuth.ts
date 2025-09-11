import { Request, Response, NextFunction } from "express";
import { verifyAccess } from "../modules/auth/tokens";
import { prisma } from "../db/prisma";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies?.access_token;
  if (!token) return res.status(401).json({ error: "unauthorized" });
  try {
    const { uid, v } = verifyAccess(token);
    const user = await prisma.preRegistrationUser.findUnique({
      where: { id: uid },
      select: { id: true, authTokenVersion: true },
    });
    if (!user || user.authTokenVersion !== v)
      return res.status(401).json({ error: "unauthorized" });
    (req as any).user = { id: user.id };
    next();
  } catch {
    res.status(401).json({ error: "unauthorized" });
  }
}
