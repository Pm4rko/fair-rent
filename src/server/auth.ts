import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { DemoMailer } from "@/services/mailer";
import type { Mailer } from "@/services/types";
import { db } from "./db";
import * as schema from "./schema";

// Swap for a real provider (SMTP, Postmark) here; with a real mailer, email confirmation becomes mandatory.
export const mailer: Mailer = new DemoMailer();

// One Vercel deployment answers on several addresses (its own URL, the branch URL, the production domain). Better Auth
// refuses requests from an origin it does not know, so all of them are trusted; the base URL is the production domain.
const vercelOrigins = [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]
  .filter((h): h is string => !!h)
  .map((h) => `https://${h}`);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? (process.env.VERCEL_ENV === "production" ? vercelOrigins.at(-1) : undefined),
  trustedOrigins: vercelOrigins,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "sqlite", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 10,
    maxPasswordLength: 128,
    // A reset is often the answer to a stolen password: end every session, not just future ones.
    revokeSessionsOnPasswordReset: true,
    requireEmailVerification: !mailer.isSimulated,
    sendResetPassword: async ({ user, url }) =>
      mailer.send({ to: user.email, subject: "Passwort zurücksetzen", text: `Neues Passwort festlegen: ${url}`, link: url }),
  },
  emailVerification: {
    sendOnSignUp: !mailer.isSimulated,
    sendVerificationEmail: async ({ user, url }) =>
      mailer.send({ to: user.email, subject: "E-Mail-Adresse bestätigen", text: `Bitte bestätige deine Adresse: ${url}`, link: url }),
  },
  user: {
    additionalFields: { rentSharedYear: { type: "number", required: false, input: false } },
    // No deleteUser here: /konto deletes through src/server/account.ts, which removes every row in one transaction.
  },
  session: { expiresIn: 60 * 60 * 24 * 30 },
  // 30 requests per minute per IP and endpoint; Better Auth's own stricter rules still apply to sign-in, sign-up
  // and password reset. The session lookup runs on every page, so it is not limited (it only reads the cookie).
  rateLimit: { enabled: true, window: 60, max: 30, customRules: { "/get-session": false } },
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
