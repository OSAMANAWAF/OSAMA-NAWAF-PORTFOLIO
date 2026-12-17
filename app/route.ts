import type { NextRequest } from "next/server";

export function GET(req: NextRequest) {
  const first = (req.headers.get("accept-language") ?? "").split(",")[0].toLowerCase();
  const lang = !first || first.startsWith("ar") ? "ar" : "en";
  return new Response(null, { status: 307, headers: { Location: `/${lang}`, Vary: "Accept-Language" } });
}
