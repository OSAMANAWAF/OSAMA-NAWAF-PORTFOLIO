import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/contact";
import { pick } from "@/components/frame";
import { ProjectGrid } from "@/components/project-grid";
import { copy, isLang, workHref, WORK_RESULTS_ID } from "@/lib/i18n";
import { getContent } from "@/lib/store";
import { CATEGORIES, CATEGORY_KEYS, type Category } from "@/lib/types";

type Props = { params: Promise<{ lang: string }>; searchParams: Promise<{ type?: string }> };
const previousFilters: Record<string, Category> = { facade: "architecture", plans: "architecture", commercial: "cafes" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return isLang(lang) ? { title: copy[lang].work, alternates: { canonical: `/${lang}/projects`, languages: { ar: "/ar/projects", en: "/en/projects" } } } : {};
}

export default async function Projects({ params, searchParams }: Props) {
  const [{ lang }, { type }] = await Promise.all([params, searchParams]);
  if (!isLang(lang)) notFound();
  const t = copy[lang];
  const { projects, profile } = await getContent();
  const live = projects.filter((p) => p.published && !p.plansOnly);
  const cat = CATEGORY_KEYS.find((key) => key === type) ??
    (type && Object.hasOwn(previousFilters, type) ? previousFilters[type] : null);
  const base = `/${lang}/projects`;
  return (
    <>
      <section className="sec">
        <h1 className="wrap title" id={WORK_RESULTS_ID}>{t.work}</h1>
        <nav className="wrap filters" aria-label={t.type}>
          <a href={workHref(lang)} aria-current={cat ? undefined : "page"}>{t.all}</a>
          {CATEGORY_KEYS.map((c) => <a key={c} href={`${base}?type=${c}#${WORK_RESULTS_ID}`} aria-current={c === cat ? "page" : undefined}>{CATEGORIES[c][lang]}</a>)}
        </nav>
        {(cat ? [cat] : CATEGORY_KEYS).map((c) => {
          const shown = live.filter((p) => p.categories[0] === c);
          return (
            <section key={c} className="projects-category" aria-labelledby={`category-${c}`}>
              <div className="wrap">
                <h2 id={`category-${c}`}>{CATEGORIES[c][lang]}</h2>
                {c === "architecture" && <p className="projects-category-note">{t.architectureScope}</p>}
              </div>
              {shown.length ? <ProjectGrid projects={shown} lang={lang} /> : <p className="wrap empty">{t.emptyCategory}</p>}
            </section>
          );
        })}
      </section>
      <Contact profile={profile} lang={lang} backdrop={pick(live.at(-1)?.images.filter((image) => image.kind === "render") ?? [], 2)[0]} />
    </>
  );
}
