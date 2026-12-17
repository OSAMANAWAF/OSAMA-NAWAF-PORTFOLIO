import "server-only";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "on_admin";
const DAYS = 7;

/** Both must be set; there is deliberately no default password. */
export const isConfigured = () => (process.env.ADMIN_PASSWORD ?? "").length >= 10 && (process.env.SESSION_SECRET ?? "").length >= 32;

const digest = (s: string) => createHash("sha256").update(s).digest();
// The password is part of the key, so changing it signs every session out.
const sign = (exp: string) => createHmac("sha256", `${process.env.SESSION_SECRET}:${process.env.ADMIN_PASSWORD}`).update(exp).digest("base64url");

export const checkPassword = (given: string) => isConfigured() && timingSafeEqual(digest(given), digest(process.env.ADMIN_PASSWORD!));

export async function startSession() {
  const exp = String(Date.now() + DAYS * 864e5);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!isConfigured()) return false;
  const [exp, mac] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  return timingSafeEqual(digest(mac), digest(sign(exp)));
}
