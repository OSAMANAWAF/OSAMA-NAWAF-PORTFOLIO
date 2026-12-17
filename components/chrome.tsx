"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function ThemeButton({ label }: { label: string }) {
  return (
    <button type="button" className="tool" aria-label={label} onClick={() => {
      const root = document.documentElement;
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch {}
    }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" /></svg>
    </button>
  );
}

/** Keeps the reader on the same page when the language changes. */
export function LangLink({ to, label }: { to: string; label: string }) {
  const path = usePathname();
  return <a className="tool" lang={to} hrefLang={to} href={path.replace(/^\/(ar|en)(?=\/|$)/, `/${to}`)}>{label}</a>;
}

export function Menu({ label, links }: { label: string; links: [string, string][] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) ref.current?.removeAttribute("open");
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("keydown", close); };
  }, []);
  return (
    <details className="menu" ref={ref}>
      <summary>{label}</summary>
      <div>{links.map(([href, text]) => <a key={href} href={href} onClick={() => ref.current?.removeAttribute("open")}>{text}</a>)}</div>
    </details>
  );
}
