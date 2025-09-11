import { prisma } from "../../db/prisma";
import { Request, Response } from "express";

export async function startDonationCheckout(req: Request, res: Response) {
  const { amountCents, email } = (req as any).input;
  const userId = (req as any).user?.id || null;

  if (!userId && !email)
    return res.status(400).json({ error: "email_required" });

  const normalizedEmail = userId
    ? (await prisma.preRegistrationUser.findUnique({
        where: { id: userId },
        select: { email: true },
      }))!.email
    : email!.toLowerCase();

  const intent = await prisma.donationIntent.create({
    data: {
      preRegUserId: userId,
      email: normalizedEmail,
      amountCents,
      status: "INITIATED",
      currency: "USD",
    },
    select: { id: true },
  });

  // TODO: create Stripe Checkout Session here; include intent.id in client_reference_id
  // const session = await stripe.checkout.sessions.create({...})
  // res.json({ ok: true, url: session.url })

  res.json({ ok: true, id: intent.id });
}

export async function myDonations(req: Request, res: Response) {
  const uid = (req as any).user.id;
  const items = await prisma.donationIntent.findMany({
    where: { preRegUserId: uid },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      amountCents: true,
      currency: true,
      status: true,
      createdAt: true,
    },
  });
  res.json({ items });
}
