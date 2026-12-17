import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { copy, isLang, month, waLink } from "@/lib/i18n";
import { getContent } from "@/lib/store";
import { CATEGORIES } from "@/lib/types";

type Props = { params: Promise<{ lang: string; slug: string }> };

async function find({ params }: Props) {
  const { lang, slug } = await params;
  const { projects, profile } = await getContent();
  const live = projects.filter((p) => p.published);
  const project = live.find((p) => p.slug === slug);
  if (!project || !isLang(lang)) return null;
  const related = live.filter((p) => p.plansOnly === project.plansOnly);
  const at = related.indexOf(project);
  return { lang, profile, project, next: related.length > 1 ? related[(at + 1) % related.length] : null };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const hit = await find(props);
  if (!hit) return {};
  const { project: p, lang } = hit;
  const cover = p.images.find((image) => image.kind === (p.plansOnly ? "plan" : "render"));
  return {
    title: p.title[lang],
    description: p.description[lang],
    alternates: { canonical: `/${lang}/projects/${p.slug}`, languages: { ar: `/ar/projects/${p.slug}`, en: `/en/projects/${p.slug}` } },
    openGraph: cover ? { images: [{ url: cover.src, width: cover.w, height: cover.h }] } : undefined,
  };
}

export default async function ProjectPage(props: Props) {
  const hit = await find(props);
  if (!hit) notFound();
  const { project: p, next, lang, profile } = hit;
  const t = copy[lang];
  const title = p.title[lang];
  const facts: [string, string][] = [
    [t.date, month(p.date, lang)],
    [t.type, p.plansOnly ? t.architecturalPlans : p.categories.map((c) => CATEGORIES[c][lang]).join(t.comma)],
    [t.tools, p.tags.join(lang === "ar" ? "، " : ", ")],
  ];
  return (
    <article className="wrap" style={{ paddingBlockEnd: 96 }}>
      <header className="p-head">
        <div><h1 className="title">{title}</h1><p className="desc">{p.description[lang]}</p></div>
        <dl className="facts">{facts.filter((f) => f[1]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </header>
      <Gallery images={p.images} title={title} lang={lang} labels={{ close: t.close, prev: t.prev, next: t.nextImg }} plansTitle={t.plans} imageWord={t.image} />
      {p.quote[lang].trim() && <section className="quote"><h2>{t.quote}</h2><blockquote>{p.quote[lang]}</blockquote></section>}
      <div className="p-end">
        <div className="btns">
          {profile.whatsapp && <a className="btn fill" href={waLink(profile.whatsapp, t.askText + title)} target="_blank" rel="noopener noreferrer">{t.ask}</a>}
          {p.url && <a className="btn" href={p.url} target="_blank" rel="noopener noreferrer">{/behance\.net/.test(p.url) ? t.behance : new URL(p.url).hostname}</a>}
        </div>
        {next && <Link className="nx" href={`/${lang}/projects/${next.slug}`}>{t.next}<b>{next.title[lang]}</b></Link>}
      </div>
    </article>
  );
}
