import { createNeonAuth } from "@neon/auth/next/server";

let instance: ReturnType<typeof createNeonAuth> | undefined;

/** Created on first use so a build without the secrets still works. */
export function neonAuth() {
  instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: process.env.NEON_AUTH_COOKIE_SECRET! },
  });
  return instance;
}

type Result = Promise<{ error: { message?: string } | null }>;

/**
 * The emailed-code calls. The SDK supports them on the server (see its endpoint list),
 * but version 0.8.2 leaves them out of its types.
 */
export function emailCode() {
  const auth = neonAuth() as unknown as {
    emailOtp: { sendVerificationOtp(input: { email: string; type: "sign-in" }): Result };
    signIn: { emailOtp(input: { email: string; otp: string }): Result };
  };
  return {
    send: (email: string) => auth.emailOtp.sendVerificationOtp({ email, type: "sign-in" }),
    verify: (email: string, otp: string) => auth.signIn.emailOtp({ email, otp }),
  };
}
