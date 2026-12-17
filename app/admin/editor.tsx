"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CATEGORIES, CATEGORY_KEYS, type Category, type Content, type Img, type Project, type Text } from "@/lib/types";

const uid = () => crypto.randomUUID();
const blank = (): Text => ({ ar: "", en: "" });
const move = <T,>(list: T[], from: number, to: number) => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
const put = <T,>(list: T[], at: number, item: T) => list.map((x, i) => (i === at ? item : x));
const drop = <T,>(list: T[], at: number) => list.filter((_, i) => i !== at);

/** Shrinks large renders in the browser, so uploads stay fast and under host limits. */
async function shrink(file: File): Promise<Blob> {
  if (file.size < 1_500_000) return file;
  const bmp = await createImageBitmap(file).catch(() => null);
  if (!bmp) return file;
  const k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob((b) => r(b ?? file), "image/jpeg", 0.92));
}

async function upload(file: File): Promise<{ src: string; w: number; h: number }> {
  const body = new FormData();
  body.append("file", await shrink(file), "image");
  const res = await fetch("/api/admin/upload", { method: "POST", body }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(`${file.name}: ${data?.error ?? "تعذّر رفع الصورة. تأكد من الاتصال."}`);
  return data;
}

function Field({ label, value, onChange, area, hint, ...rest }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string; dir?: string; type?: string; placeholder?: string }) {
  return (
    <label className="f">
      <span>{label}</span>
      {area ? <textarea rows={5} value={value} onChange={(e) => onChange(e.target.value)} {...rest} /> : <input value={value} onChange={(e) => onChange(e.target.value)} {...rest} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Both({ label, value, onChange, area }: { label: string; value: Text; onChange: (v: Text) => void; area?: boolean }) {
  return (
    <div className="two">
      <Field label={`${label} (عربي)`} value={value.ar} onChange={(ar) => onChange({ ...value, ar })} area={area} dir="rtl" />
      <Field label={`${label} (إنجليزي)`} value={value.en} onChange={(en) => onChange({ ...value, en })} area={area} dir="ltr" />
    </div>
  );
}

function Order({ i, n, onMove, onDelete, what }: { i: number; n: number; onMove: (to: number) => void; onDelete: () => void; what: string }) {
  const [sure, setSure] = useState(false);
  return (
    <div className="ord">
      <button type="button" disabled={i === 0} onClick={() => onMove(i - 1)} aria-label={`قدّم ${what}`}>قدّم</button>
      <button type="button" disabled={i === n - 1} onClick={() => onMove(i + 1)} aria-label={`أخّر ${what}`}>أخّر</button>
      {sure
        ? <><button type="button" className="del" onClick={onDelete}>تأكيد الحذف</button><button type="button" onClick={() => setSure(false)}>تراجع</button></>
        : <button type="button" onClick={() => setSure(true)} aria-label={`احذف ${what}`}>حذف</button>}
    </div>
  );
}

function Picker({ label, multiple, onDone }: { label: string; multiple?: boolean; onDone: (img: { src: string; w: number; h: number }) => void }) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  return (
    <div>
      <label className={busy ? "pick busy" : "pick"}>
        {busy || label}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={Boolean(busy)} onChange={async (e) => {
          const input = e.currentTarget;
          const files = [...(input.files ?? [])];
          const errors: string[] = [];
          setError("");
          for (const [i, f] of files.entries()) {
            setBusy(`جارٍ الرفع ${i + 1} من ${files.length}…`);
            try { onDone(await upload(f)); } catch (err) { errors.push((err as Error).message); }
          }
          setBusy("");
          setError(errors.join("، "));
          input.value = "";
        }} />
      </label>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}

function ProjectForm({ p, set }: { p: Project; set: (f: (p: Project) => Project) => void }) {
  const edit = (patch: Partial<Project>) => set((x) => ({ ...x, ...patch }));
  const img = (i: number, patch: Partial<Img>) => edit({ images: put(p.images, i, { ...p.images[i], ...patch }) });
  const [tags, setTags] = useState(p.tags.join(", "));
  function mediaSection(kind: Img["kind"], title: string, uploadLabel: string) {
    const items = p.images.map((media, index) => ({ media, index })).filter(({ media }) => media.kind === kind);
    const itemName = kind === "plan" ? "المخطط" : "الصورة";
    return (
      <section className="project-section" aria-labelledby={`media-${kind}`}>
        <h3 id={`media-${kind}`}>{title}</h3>
        <Picker label={uploadLabel} multiple onDone={(r) => set((x) => ({ ...x, images: [...x.images, { ...r, kind, label: blank() }] }))} />
        {items.length > 0 && (
          <ul className="imgs">
            {items.map(({ media, index }, position) => {
              const name = `${itemName} ${position + 1}`;
              return (
                <li key={media.src}>
                  <img src={media.src} alt="" />
                  {!p.plansOnly && (
                    <select aria-label={`نوع ${name}`} value={media.kind} onChange={(e) => img(index, { kind: e.target.value as Img["kind"] })}>
                      <option value="render">صورة</option><option value="plan">مخطط</option>
                    </select>
                  )}
                  <input aria-label={`اسم ${name} بالعربي`} placeholder="الاسم بالعربي (اختياري)" value={media.label.ar} onChange={(e) => img(index, { label: { ...media.label, ar: e.target.value } })} />
                  <input aria-label={`اسم ${name} بالإنجليزي`} placeholder="Name in English" dir="ltr" value={media.label.en} onChange={(e) => img(index, { label: { ...media.label, en: e.target.value } })} />
                  <Order i={position} n={items.length} what={name} onMove={(to) => edit({ images: move(p.images, index, items[to].index) })} onDelete={() => edit({ images: drop(p.images, index) })} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    );
  }
  return (
    <>
      <label className="check"><input type="checkbox" checked={p.published} onChange={(e) => edit({ published: e.target.checked })} />ظاهر على الموقع</label>
      <Both label="اسم المشروع" value={p.title} onChange={(title) => edit({ title })} />
      <Both label="الوصف" value={p.description} onChange={(description) => edit({ description })} area />
      <div className="two">
        <Field label="تاريخ المشروع" type="month" value={p.date} onChange={(date) => edit({ date })} dir="ltr" hint="اتركه فارغاً إذا ما بدك يظهر" />
        <Field label="رابط الصفحة" value={p.slug} onChange={(slug) => edit({ slug })} dir="ltr" hint="حروف إنجليزية صغيرة وأرقام وشرطات، مثل riyadh-villa" />
        <Field label="البرامج المستخدمة" value={tags} onChange={(v) => { setTags(v); edit({ tags: v.split(/[,،]/).map((s) => s.trim()).filter(Boolean) }); }} dir="ltr" hint="افصل بينها بفاصلة" />
        <Field label="رابط خارجي (Behance مثلاً)" value={p.url} onChange={(url) => edit({ url: url.trim() })} dir="ltr" />
      </div>
      {p.plansOnly ? <p className="note">مشروع مخططات معمارية</p> : (
        <>
          <fieldset><legend>قسم المشروع</legend>
            {CATEGORY_KEYS.map((c) => (
              <label className="check" key={c}><input type="radio" name="project-category" checked={p.categories[0] === c} onChange={() => edit({ categories: [c] })} />{CATEGORIES[c].ar}</label>
            ))}
            <p className="note">المشاريع المعمارية تشمل المخططات والواجهات المعمارية.</p>
          </fieldset>
          {mediaSection("render", "صور المشروع", "ارفع صور")}
        </>
      )}
      {mediaSection("plan", "المخططات المعمارية", "ارفع مخططات")}
      <Both label="رأي العميل (اختياري)" value={p.quote} onChange={(quote) => edit({ quote })} area />
    </>
  );
}

const TABS = { projects: "المشاريع", profile: "البيانات والتواصل", experience: "الخبرة", education: "التعليم", skills: "المهارات" } as const;
type Tab = keyof typeof TABS;

export function Editor({ initial }: { initial: Content }) {
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [tab, setTab] = useState<Tab>("projects");
  const [openId, setOpenId] = useState<string | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const dirty = c !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const patch = (p: Partial<Content>) => { setStatus(null); setC((x) => ({ ...x, ...p })); };
  const prof = (p: Partial<Content["profile"]>) => { setStatus(null); setC((x) => ({ ...x, profile: { ...x.profile, ...p } })); };
  const open = (id: string | null) => { setOpenId(id); top.current?.scrollIntoView(); };

  function addProject(category: Category, plansOnly = false) {
    const id = uid();
    const project: Project = {
      id, slug: `project-${id.slice(0, 6)}`, title: blank(), date: "",
      description: blank(), tags: [], categories: [category], url: "",
      quote: blank(), published: true, plansOnly, images: [],
    };
    setStatus(null);
    setC((previous) => ({ ...previous, projects: [project, ...previous.projects] }));
    open(id);
  }

  async function save() {
    const nameless = c.projects.find((p) => p.published && (!p.title.ar.trim() || !p.title.en.trim()));
    if (nameless) {
      const nameAr = nameless.title.ar.trim();
      const nameEn = nameless.title.en.trim();
      const title = nameAr || nameEn || nameless.slug;
      const missing = nameAr ? "الاسم بالإنجليزي" : nameEn ? "الاسم بالعربي" : "الاسم بالعربي والإنجليزي";
      setTab("projects");
      open(nameless.id);
      setStatus({ ok: false, text: `كمّل ${missing} للمشروع «${title}»، أو شيل علامة «ظاهر على الموقع» لتحفظه كمسودة.` });
      return;
    }
    if (c.projects.some((p) => !p.categories.length)) return setStatus({ ok: false, text: "اختَر قسم لكل مشروع قبل الحفظ." });
    setBusy(true);
    const sent = c;
    const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sent) }).catch(() => null);
    const data = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) return setStatus({ ok: false, text: data?.error ?? "تعذّر الاتصال بالسيرفر. تعديلاتك لسا هون، جرّب مرة ثانية." });
    const next = { ...sent, rev: data.rev as number };
    setSaved(next);
    // Keep anything typed while the request was in flight.
    setC((now) => (now === sent ? next : { ...now, rev: next.rev }));
    setStatus({ ok: true, text: "انحفظ، والموقع تحدّث." });
  }

  const at = c.projects.findIndex((p) => p.id === openId);
  const current = c.projects[at];
  let body: ReactNode;

  if (tab === "projects") {
    const indexed = c.projects.map((project, index) => ({ project, index }));
    const featured = c.projects.filter((project) => project.published && !project.plansOnly).slice(0, 3);
    body = current ? (
      <>
        <button type="button" onClick={() => open(null)}>رجوع لكل المشاريع</button>
        <h2>{current.title.ar || (current.plansOnly ? "مشروع مخططات جديد" : "مشروع جديد")}</h2>
        <ProjectForm key={current.id} p={current} set={(f) => { setStatus(null); setC((x) => ({ ...x, projects: x.projects.map((p) => (p.id === current.id ? f(p) : p)) })); }} />
      </>
    ) : (
      <>
        <h2>المشاريع</h2>
        <p className="note">أول 3 مشاريع ظاهرة بتطلع بالصفحة الرئيسية.</p>
        {CATEGORY_KEYS.map((category) => {
          const label = CATEGORIES[category].ar;
          const items = indexed.filter(({ project }) => project.categories[0] === category);
          return (
            <section className="project-section" key={category} aria-labelledby={`admin-${category}`}>
              <div className="head">
                <h3 id={`admin-${category}`}>{label}</h3>
                <div className="ord">
                  <button type="button" className="pri" aria-label={`أضف مشروع في قسم ${label}`} onClick={() => addProject(category)}>أضف مشروع</button>
                  {category === "architecture" && <button type="button" onClick={() => addProject(category, true)}>أضف مشروع مخططات</button>}
                </div>
              </div>
              {category === "architecture" && <p className="note">المخططات والواجهات المعمارية</p>}
              {items.length ? (
                <ul className="list">
                  {items.map(({ project: p, index }, position) => {
                    const featuredPosition = featured.indexOf(p);
                    const title = p.title.ar.trim() || p.title.en.trim() || "بلا اسم";
                    return (
                      <li key={p.id}>
                        {p.images[0] ? <img src={p.images[0].src} alt="" /> : <span className="noimg">بلا صور</span>}
                        <div>
                          <button type="button" className="name" onClick={() => open(p.id)}>{title}</button>
                          <small>{p.published ? `${p.images.length} ${p.plansOnly ? "مخططات" : "صور"}` : "مخفي عن الموقع"}</small>
                          {featuredPosition >= 0 && <small>في الرئيسية · {featuredPosition + 1}</small>}
                        </div>
                        <button type="button" onClick={() => open(p.id)} aria-label={`عدّل ${title}`}>تعديل</button>
                        {p.published && !p.plansOnly && featuredPosition < 0 && (
                          <button type="button" onClick={() => patch({ projects: move(c.projects, index, 0) })}>قدّم للرئيسية</button>
                        )}
                        <Order i={position} n={items.length} what={title} onMove={(to) => {
                          const target = items[to].index;
                          const projects = [...c.projects];
                          [projects[index], projects[target]] = [projects[target], projects[index]];
                          patch({ projects });
                        }} onDelete={() => patch({ projects: drop(c.projects, index) })} />
                      </li>
                    );
                  })}
                </ul>
              ) : <p className="note">ما في مشاريع بهالقسم بعد.</p>}
            </section>
          );
        })}
      </>
    );
  } else if (tab === "profile") {
    const p = c.profile;
    const slides = p.heroProjects ?? [p.heroProject, "", ""];
    const slideOptions = c.projects.filter((project) =>
      project.published && !project.plansOnly && project.images.some((image) => image.kind === "render"));
    body = (
      <>
        <h2>البيانات والتواصل</h2>
        <Both label="الاسم" value={p.name} onChange={(name) => prof({ name })} />
        <Both label="المسمى" value={p.role} onChange={(role) => prof({ role })} />
        <Both label="المقدمة" value={p.intro} onChange={(intro) => prof({ intro })} area />
        <Both label="النبذة" value={p.about} onChange={(about) => prof({ about })} area />
        <fieldset className="item">
          <legend>السلايدر أعلى الصفحة الرئيسية</legend>
          <div className="two">
            {["المشروع الأول", "المشروع الثاني", "المشروع الثالث"].map((label, index) => (
              <label className="f" key={label}>
                <span>{label}</span>
                <select value={slideOptions.some((project) => project.id === slides[index]) ? slides[index] : ""} onChange={(e) => prof({ heroProjects: put(slides, index, e.target.value) })}>
                  <option value="">اختيار تلقائي</option>
                  {slideOptions.map((project) => (
                    <option key={project.id} value={project.id} disabled={slides.some((id, position) => position !== index && id === project.id)}>{project.title.ar || project.title.en}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <p className="note">السلايدر بيبدأ بأول صورة مرتّبة بكل مشروع. الخانة التلقائية بتتعَبّى من ترتيب المشاريع.</p>
        </fieldset>
        <h3>الصورة الشخصية</h3>
        <div className="photo">{p.photo && <img src={p.photo.src} alt="" />}<div><Picker label="غيّر الصورة" onDone={(photo) => prof({ photo })} />{p.photo && <button type="button" onClick={() => prof({ photo: null })}>احذف الصورة</button>}</div></div>
        <h3>التواصل</h3>
        <div className="two">
          <Field label="واتساب" value={p.whatsapp} onChange={(v) => prof({ whatsapp: v.replace(/[^\d+]/g, "") })} dir="ltr" hint="بالصيغة الدولية ويبدأ بـ +" />
          <Field label="الهاتف" value={p.phone} onChange={(phone) => prof({ phone })} dir="ltr" />
          <Field label="الإيميل" value={p.email} onChange={(v) => prof({ email: v.trim() })} dir="ltr" />
          <Field label="Behance" value={p.behance} onChange={(v) => prof({ behance: v.trim() })} dir="ltr" />
          <Field label="LinkedIn" value={p.linkedin} onChange={(v) => prof({ linkedin: v.trim() })} dir="ltr" />
        </div>
      </>
    );
  } else if (tab === "skills") {
    body = (
      <>
        <div className="head"><h2>المهارات</h2><button type="button" className="pri" onClick={() => patch({ skills: [{ id: uid(), name: blank(), level: "advanced", group: "software" }, ...c.skills] })}>أضف مهارة</button></div>
        {c.skills.map((s, i) => {
          const set = (x: Partial<typeof s>) => patch({ skills: put(c.skills, i, { ...s, ...x }) });
          return (
            <div className="item" key={s.id}>
              <Both label="المهارة" value={s.name} onChange={(name) => set({ name })} />
              <div className="two">
                <label className="f"><span>المستوى</span><select value={s.level} onChange={(e) => set({ level: e.target.value as typeof s.level })}><option value="advanced">متقدّم</option><option value="intermediate">متوسط</option><option value="beginner">مبتدئ</option></select></label>
                <label className="f"><span>القسم</span><select value={s.group} onChange={(e) => set({ group: e.target.value as typeof s.group })}><option value="software">البرامج</option><option value="site">الموقع والتنفيذ</option></select></label>
              </div>
              <Order i={i} n={c.skills.length} what={s.name.ar} onMove={(to) => patch({ skills: move(c.skills, i, to) })} onDelete={() => patch({ skills: drop(c.skills, i) })} />
            </div>
          );
        })}
      </>
    );
  } else {
    const key = tab;
    const list = c[key];
    body = (
      <>
        <div className="head"><h2>{TABS[key]}</h2><button type="button" className="pri" onClick={() => patch({ [key]: [{ id: uid(), date: blank(), title: blank(), description: blank() }, ...list] })}>أضف سطر</button></div>
        {list.map((e, i) => {
          const set = (x: Partial<typeof e>) => patch({ [key]: put(list, i, { ...e, ...x }) });
          return (
            <div className="item" key={e.id}>
              <Both label={key === "education" ? "الشهادة" : "المسمى والجهة"} value={e.title} onChange={(title) => set({ title })} />
              <Both label="الفترة" value={e.date} onChange={(date) => set({ date })} />
              <Both label={key === "education" ? "الجامعة" : "التفاصيل"} value={e.description} onChange={(description) => set({ description })} area={key === "experience"} />
              <Order i={i} n={list.length} what={e.title.ar} onMove={(to) => patch({ [key]: move(list, i, to) })} onDelete={() => patch({ [key]: drop(list, i) })} />
            </div>
          );
        })}
      </>
    );
  }

  return (
    <div ref={top}>
      <header className="bar">
        <strong>لوحة التحكم</strong>
        <p role="status" className={status && !status.ok ? "err" : ""}>{status?.text ?? (dirty ? "في تعديلات ما انحفظت" : "")}</p>
        <a href="/ar" target="_blank">افتح الموقع</a>
        <button type="button" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); location.reload(); }}>خروج</button>
        <button type="button" className="pri" disabled={!dirty || busy} onClick={save}>{busy ? "جارٍ الحفظ…" : "احفظ"}</button>
      </header>
      <div className="cols">
        <nav aria-label="أقسام اللوحة">{(Object.keys(TABS) as Tab[]).map((k) => <button key={k} type="button" aria-current={k === tab ? "page" : undefined} onClick={() => { setTab(k); open(null); }}>{TABS[k]}</button>)}</nav>
        <main>{body}</main>
      </div>
    </div>
  );
}
