import { Request, Response } from "express";

export async function stripeWebhook(req: Request, res: Response) {
  // TODO: verify signature, parse event, update DonationIntent by client_reference_id
  // e.g., status -> 'SUCCEEDED' | 'CANCELED' | 'REQUIRES_ACTION'
  res.json({ ok: true });
}
