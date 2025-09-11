import { z } from "zod";
export const StartDonationDto = z.object({
  amountCents: z.number().int().positive().max(50_00),
  email: z.string().email().optional(), // required if not logged-in
});
