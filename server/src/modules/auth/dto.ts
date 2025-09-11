import { z } from "zod";

export const LoginDto = z.object({
  emailOrUsername: z.string().min(3),
  password: z.string().min(8),
});

export const RefreshDto = z.object({}); // body empty (uses cookie)

export const ForgotPasswordDto = z.object({ email: z.string().email() });
export const ResetPasswordDto = z.object({
  token: z.string().min(32),
  newPassword: z.string().min(8),
});
