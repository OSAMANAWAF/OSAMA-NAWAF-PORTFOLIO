import { copy, waLink } from "@/lib/i18n";
import type { Content, Img, Lang } from "@/lib/types";

export function Contact({ profile: p, lang, backdrop }: { profile: Content["profile"]; lang: Lang; backdrop?: Img }) {
  const t = copy[lang];
  const rows = [
    [t.email, p.email && `mailto:${p.email}`, p.email],
    [t.phone, p.phone && `tel:${p.phone.replace(/[^\d+]/g, "")}`, p.phone],
    ["Behance", p.behance, p.behance.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")],
    ["LinkedIn", p.linkedin, p.linkedin.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")],
  ].filter((r) => r[1]);
  return (
    <section className="wrap contact" id="contact">
      {backdrop && <img className="haze" src={backdrop.src} alt="" loading="lazy" />}
      <div className="contact-in">
        <div>
          <h2>{t.contactTitle}</h2>
          <p>{t.contactText}</p>
          {p.whatsapp && <a className="btn fill" href={waLink(p.whatsapp)} target="_blank" rel="noopener noreferrer">{t.whatsapp}</a>}
        </div>
        <dl>{rows.map(([label, href, text]) => <div key={label}><dt>{label}</dt><dd><a href={href}><bdi dir="ltr">{text}</bdi></a></dd></div>)}</dl>
      </div>
    </section>
  );
}
