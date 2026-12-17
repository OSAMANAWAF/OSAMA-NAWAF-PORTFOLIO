import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/i18n";
import { getContent } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await getContent();
  const paths = ["", "/projects", ...projects.filter((p) => p.published).map((p) => `/projects/${p.slug}`)];
  return paths.flatMap((p) => (["ar", "en"] as const).map((l) => ({
    url: `${siteUrl()}/${l}${p}`,
    alternates: { languages: { ar: `${siteUrl()}/ar${p}`, en: `${siteUrl()}/en${p}` } },
  })));
}
