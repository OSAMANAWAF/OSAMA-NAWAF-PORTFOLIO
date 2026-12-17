"use client";

import { usePathname } from "next/navigation";
import { copy, workHref } from "@/lib/i18n";

export default function NotFound() {
  const lang = usePathname().startsWith("/en") ? "en" : "ar";
  const t = copy[lang];
  return (
    <div className="wrap sec">
      <h1 style={{ fontSize: "clamp(2rem, 5vw, 4rem)" }}>{t.notFound}</h1>
      <p style={{ marginBlock: "16px 28px" }}>{t.notFoundText}</p>
      <a className="btn fill" href={workHref(lang)}>{t.seeWork}</a>
    </div>
  );
}
