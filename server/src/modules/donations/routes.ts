import { Router } from "express";
import { validate } from "../../middleware/validate";
import { requireAuth } from "../../middleware/requireAuth";
import { StartDonationDto } from "./dto";
import { startDonationCheckout, myDonations } from "./controllers";
// import { stripeWebhook } from './stripe'

const router = Router();

// Logged-in path (email inferred)
router.post(
  "/donations/checkout",
  requireAuth,
  validate(StartDonationDto),
  startDonationCheckout
);
router.get("/donations/mine", requireAuth, myDonations);

// Public fallback (if you want donate-with-email without login):
// router.post('/donations/checkout/public', validate(StartDonationDto), startDonationCheckout)

// Webhook (remember raw body in app.ts when you enable it):
// router.post('/webhooks/stripe', stripeWebhook)

export default router;
