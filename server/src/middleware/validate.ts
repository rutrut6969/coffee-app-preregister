import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";

export function validate<T extends ZodSchema<any>>(schema: T) {
  return (req: Request, res: Response, next: NextFunction) => {
    const data = ["GET", "DELETE"].includes(req.method) ? req.query : req.body;
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      return res
        .status(400)
        .json({ error: "validation_error", details: parsed.error.flatten() });
    }
    // attach parsed data so controllers get typed, sanitized input
    (req as any).input = parsed.data;
    next();
  };
}
