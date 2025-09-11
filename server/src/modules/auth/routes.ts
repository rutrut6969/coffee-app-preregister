import { Router } from "express";
import cookieParser from "cookie-parser";
import { validate } from "../../middleware/validate";
import { requireAuth } from "../../middleware/requireAuth";
import { LoginDto, RefreshDto } from "./dto";
import { login, refresh, me, logout } from "./controllers";

const router = Router();

// cookies needed for auth
router.use(cookieParser());

router.post("/auth/login", validate(LoginDto), login);
router.post("/auth/refresh", validate(RefreshDto), refresh);
router.post("/auth/logout", requireAuth, logout);
router.get("/me", requireAuth, me);

export default router;
