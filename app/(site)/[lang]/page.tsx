import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/contact";
import { pick } from "@/components/frame";
import { Hero } from "@/components/hero";
import { ProjectGrid } from "@/components/project-grid";
import { sliderProjects } from "@/lib/featured-projects";
import { copy, isLang, siteUrl, workHref } from "@/lib/i18n";
import { getContent } from "@/lib/store";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const hero = sliderProjects(await getContent())[0]?.images.find((image) => image.kind === "render");
  return {
    alternates: { canonical: `/${lang}`, languages: { ar: "/ar", en: "/en" } },
    openGraph: hero ? { images: [{ url: hero.src, width: hero.w, height: hero.h }] } : undefined,
  };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = copy[lang];
  const { profile, projects: all, experience, education, skills } = await getContent();
  const projects = all.filter((p) => p.published && !p.plansOnly);
  const planProjects = all.filter((p) => p.published && p.images.some((image) => image.kind === "plan"));
  const slides = sliderProjects({ projects, profile }).map((p) => {
    const [cover, ...rest] = p.images.filter((image) => image.kind === "render");
    const images = cover.w > cover.h ? [cover] : [cover, ...rest.filter((image) => image.w <= image.h).slice(0, 2)];
    return { id: p.id, href: `/${lang}/projects/${p.slug}`, title: p.title[lang], images };
  });
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: profile.name[lang], jobTitle: profile.role[lang],
    url: `${siteUrl()}/${lang}`, sameAs: [profile.behance, profile.linkedin].filter(Boolean),
  };

  const job = (e: (typeof experience)[number]) => {
    const [role, ...org] = e.title[lang].split(" · ");
    const top = <><span className="d">{e.date[lang]}</span><h3>{role}</h3>{org.length > 0 && <span className="org">{org.join(t.comma)}</span>}</>;
    return <li key={e.id} className="tile">{e.description[lang] ? <details><summary>{top}</summary><p>{e.description[lang]}</p></details> : top}</li>;
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      <section className="wrap hero">
        <div className="hero-text">
          <div><h1>{profile.name[lang]}</h1><p className="role">{profile.role[lang]}</p></div>
          <div>
            <p className="intro">{profile.intro[lang]}</p>
            <div className="btns">
              <a className="btn fill" href="#work">{t.seeWork}</a>
              <a className="btn" href="#contact">{t.contact}</a>
            </div>
          </div>
        </div>
        {slides.length > 0 && <Hero slides={slides} labels={{ open: t.openProject, pause: t.pause, play: t.play }} />}
      </section>

      <section className="sec" id="work">
        <div className="wrap head"><h2>{t.work}</h2><a className="link" href={workHref(lang)}>{t.allWork}</a></div>
        {projects.length ? <ProjectGrid projects={projects.slice(0, 3)} lang={lang} /> : <p className="wrap empty">{t.emptyWork}</p>}
      </section>

      {planProjects.length > 0 && (
        <section id="architectural-plans" aria-labelledby="architectural-plans-title">
          <div className="wrap head"><h2 id="architectural-plans-title">{t.architecturalPlans}</h2></div>
          <ProjectGrid projects={planProjects} lang={lang} media="plan" />
        </section>
      )}

      <section className="sec wrap about" id="about">
        {profile.photo && <img className="reveal" src={profile.photo.src} width={profile.photo.w} height={profile.photo.h} alt={profile.name[lang]} loading="lazy" />}
        <div><h2>{t.about}</h2>{profile.about[lang].split(/\n\s*\n/).map((p, i) => <p key={i}>{p}</p>)}</div>
      </section>

      <section className="wrap xp" id="experience">
        <h2>{t.experience}</h2>
        <ul className="tiles two">{experience.slice(0, 4).map(job)}</ul>
        {experience.length > 4 && (
          <details className="rest"><summary className="btn">{t.restXp}</summary><ul className="tiles two">{experience.slice(4).map(job)}</ul></details>
        )}
        <div className="tiles three">
          {(["software", "site"] as const).map((g) => (
            <div key={g} className="tile">
              <h3>{t[g]}</h3>
              {(["advanced", "intermediate", "beginner"] as const).map((lv) => {
                const list = skills.filter((s) => s.group === g && s.level === lv);
                return list.length > 0 && <div key={lv}><span className="d">{t.level[lv]}</span><p>{list.map((s) => s.name[lang]).join(t.comma)}</p></div>;
              })}
            </div>
          ))}
          {education.length > 0 && (
            <div className="tile">
              <h3>{t.education}</h3>
              {education.map((e) => <div key={e.id}><span className="d">{e.date[lang]}</span><p>{e.title[lang]}<br /><span className="org">{e.description[lang]}</span></p></div>)}
            </div>
          )}
        </div>
      </section>
      <Contact profile={profile} lang={lang} backdrop={pick(projects.at(-1)?.images.filter((image) => image.kind === "render") ?? [], 2)[0]} />
    </>
  );
}
