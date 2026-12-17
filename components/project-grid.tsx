import Link from "next/link";
import { copy, PROJECT_PLANS_ID } from "@/lib/i18n";
import { CATEGORIES, type Img, type Lang, type Project } from "@/lib/types";
import { groups, pick } from "./frame";
import { Scrub } from "./scrub";

/** Groups of three: one tall beside two wide, mirrored every other group. Leftovers fill their row. */
function slot(i: number, n: number) {
  const group = Math.floor(i / 3);
  const pos = i % 3;
  const left = n - group * 3;
  if (left === 1) return { cls: "full", wide: 3 };
  if (left === 2) return pos ? { cls: "small", wide: 1 } : { cls: "wide", wide: 2 };
  if (pos === 0) return { cls: group % 2 ? "tall flip" : "tall", wide: 1 };
  return { cls: "wide", wide: 2 };
}

export function ProjectGrid({ projects, lang, media = "render" }: { projects: Project[]; lang: Lang; media?: Img["kind"] }) {
  const plans = media === "plan";
  const CardLink = plans ? "a" : Link;
  return (
    <div className="wrap projects">
      {projects.map((p, i) => {
        const s = slot(i, projects.length);
        const images = p.images.filter((image) => image.kind === media);
        const category = plans ? copy[lang].architecturalPlans : p.categories[0] && CATEGORIES[p.categories[0]][lang];
        const meta = [category, p.date.slice(0, 4)].filter(Boolean);
        const href = `/${lang}/projects/${p.slug}`;
        return (
          <CardLink key={p.id} href={plans && !p.plansOnly ? `${href}#${PROJECT_PLANS_ID}` : href} className={`card ${s.cls}${plans ? " plan-card" : ""}`}>
            {images.length ? <Scrub first={pick(images, s.wide)} sets={groups(images, s.wide)} /> : <span className="scrub"><span className="frame" /></span>}
            <span className="cap"><h3>{p.title[lang]}</h3><span>{meta.join(copy[lang].comma)}</span></span>
          </CardLink>
        );
      })}
    </div>
  );
}
