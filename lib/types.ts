import { z } from "zod";

const text = z.object({ ar: z.string().max(5000), en: z.string().max(5000) });
const webUrl = z.string().max(500).refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "الرابط لازم يبدأ بـ https://");
const imageSrc = z.string().max(500).refine((v) => /^\/(work|media)\/[\w.-]+$/.test(v) || /^https:\/\/[\w.-]+\.blob\.vercel-storage\.com\/[^\s]+$/.test(v), "مسار الصورة غير صالح");
const image = z.object({
  src: imageSrc,
  w: z.number().int().positive(),
  h: z.number().int().positive(),
  kind: z.enum(["render", "plan"]),
  label: text,
});
const id = z.string().min(1).max(60);
const entry = z.object({ id, date: text, title: text, description: text });

export const CATEGORIES = {
  architecture: { ar: "مشاريع معمارية", en: "Architecture projects" },
  interior: { ar: "مشاريع تصميم داخلي", en: "Interior design projects" },
  cafes: { ar: "محلات تجارية", en: "Commercial spaces" },
  landscape: { ar: "مشاريع لاندسكيب", en: "Landscape design projects" },
} as const;

export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

const savedCategories = z.array(z.enum([
  ...CATEGORY_KEYS, "commercial", "facade", "plans",
]));

// Read projects saved before plans and façades were grouped together.
function primaryCategory(categories: z.infer<typeof savedCategories>, title: Text): Category {
  if (categories.includes("landscape")) return "landscape";
  if (categories.includes("cafes") ||
      (categories.includes("commercial") && /caf[eé]|كافيه|مقهى/i.test(`${title.en} ${title.ar}`))) {
    return "cafes";
  }
  if (categories.some((key) => key === "architecture" || key === "facade" || key === "plans")) {
    return "architecture";
  }
  return categories.includes("interior") ? "interior" : "architecture";
}

export const contentSchema = z.object({
  rev: z.number().int(),
  profile: z.object({
    name: text,
    role: text,
    intro: text,
    about: text,
    photo: z.object({ src: imageSrc, w: z.number(), h: z.number() }).nullable(),
    heroProject: z.string().max(60),
    heroProjects: z.array(z.string().max(60)).length(3).optional(),
    email: z.union([z.literal(""), z.email("الإيميل غير صالح")]),
    phone: z.string().max(30),
    whatsapp: z.string().max(30).refine((v) => v === "" || /^\+\d{7,15}$/.test(v), "رقم واتساب لازم يكون بالصيغة الدولية، مثل ‎+9725…"),
    behance: webUrl,
    linkedin: webUrl,
  }),
  projects: z.array(
    z.object({
      id,
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "رابط المشروع: حروف إنجليزية صغيرة وأرقام وشرطات فقط"),
      title: text,
      date: z.union([z.literal(""), z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/)]),
      description: text,
      tags: z.array(z.string().min(1).max(60)).max(20),
      categories: savedCategories,
      url: webUrl,
      quote: text,
      published: z.boolean(),
      plansOnly: z.boolean().default(false),
      images: z.array(image).max(60),
    }).transform((project) => ({
      ...project,
      categories: [primaryCategory(project.categories, project.title)],
    })).refine((project) => !project.plansOnly ||
      (project.categories[0] === "architecture" && project.images.every((image) => image.kind === "plan")),
      "مشروع المخططات لازم يكون ضمن المشاريع المعمارية ويحتوي على مخططات فقط"),
  ).refine((p) => new Set(p.map((x) => x.slug)).size === p.length, "في مشروعين بنفس الرابط"),
  experience: z.array(entry),
  education: z.array(entry),
  skills: z.array(z.object({ id, name: text, level: z.enum(["beginner", "intermediate", "advanced"]), group: z.enum(["software", "site"]) })),
});

export type Content = z.infer<typeof contentSchema>;
export type Project = Content["projects"][number];
export type Img = Project["images"][number];
export type Text = { ar: string; en: string };
export type Lang = "ar" | "en";
