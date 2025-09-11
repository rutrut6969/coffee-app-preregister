import { Response } from "express";

const base = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function setAuthCookies(res: Response, access: string, refresh: string) {
  res.cookie("access_token", access, { ...base, maxAge: 1000 * 60 * 15 });
  res.cookie("refresh_token", refresh, {
    ...base,
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}
export function clearAuthCookies(res: Response) {
  res.clearCookie("access_token", base);
  res.clearCookie("refresh_token", base);
}
