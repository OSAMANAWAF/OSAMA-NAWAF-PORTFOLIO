import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/alexandria/index.css";
import "../../theme.css";
import "../site.css";
import { LangLink, Menu, ThemeButton } from "@/components/chrome";
import { copy, isLang, siteUrl, workHref } from "@/lib/i18n";
import { getContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#1d5b41" };

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang: l } = await params;
  const lang = isLang(l) ? l : "ar";
  const { profile } = await getContent();
  const name = profile.name[lang];
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${name} | ${profile.role[lang]}`, template: `%s | ${name}` },
    description: profile.intro[lang],
    openGraph: { siteName: name, locale: lang === "ar" ? "ar" : "en", type: "website" },
    icons: "/icon.png",
  };
}

export default async function Layout({ children, params }: Props) {
  const { lang: l } = await params;
  const lang = isLang(l) ? l : "ar";
  const t = copy[lang];
  const { profile } = await getContent();
  const work = workHref(lang);
  const links: [string, string][] = [
    [`/${lang}#about`, t.about],
    [`/${lang}#experience`, t.experience],
    [`/${lang}#contact`, t.contact],
  ];
  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme")}catch(e){}document.documentElement.dataset.theme=t||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")` }} />
      </head>
      <body id="top">
        <a className="skip" href="#main">{t.skip}</a>
        <header className="top">
          <div className="top-in">
            <a className="brand" href={`/${lang}#top`}><span className="mark" aria-hidden="true" />{profile.name[lang]}</a>
            <nav className="nav" aria-label={t.menu}>
              <a href={work}>{t.work}</a>
              {links.map(([href, text]) => <Link key={href} href={href}>{text}</Link>)}
            </nav>
            <div className="tools">
              <LangLink to={lang === "ar" ? "en" : "ar"} label={t.other} />
              <ThemeButton label={t.theme} />
              <Menu label={t.menu} links={[[work, t.work], ...links]} />
            </div>
          </div>
        </header>
        <main id="main" tabIndex={-1}>{children}</main>
        <footer className="foot"><div className="wrap"><span className="mark" aria-hidden="true" /><span>© {new Date().getFullYear()} {profile.name[lang]}</span></div></footer>
      </body>
    </html>
  );
}
