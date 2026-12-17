import { checkPassword, isConfigured, startSession } from "@/lib/auth";

const WINDOW = 10 * 60_000;
const MAX = 8;
const attempts = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  if (!isConfigured()) return Response.json({ error: "لوحة التحكم غير مفعّلة. عيّن ADMIN_PASSWORD (10 أحرف على الأقل) و SESSION_SECRET (32 حرفاً على الأقل) ثم أعد التشغيل." }, { status: 503 });
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",").pop()?.trim() ?? "local";
  const now = Date.now();
  for (const [k, v] of attempts) if (v.until < now) attempts.delete(k);
  const a = attempts.get(ip) ?? { n: 0, until: now + WINDOW };
  if (a.n >= MAX) return Response.json({ error: "محاولات كثيرة. جرّب بعد 10 دقائق." }, { status: 429 });
  const body = await req.json().catch(() => null);
  if (typeof body?.password !== "string" || !checkPassword(body.password)) {
    attempts.set(ip, { ...a, n: a.n + 1 });
    return Response.json({ error: "كلمة المرور غير صحيحة." }, { status: 401 });
  }
  attempts.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}
