import sharp from "sharp";
import { isAdmin } from "@/lib/auth";
import { saveImage } from "@/lib/store";

const MAX = 25 * 1024 * 1024;

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "انتهت الجلسة. سجّل الدخول من جديد." }, { status: 401 });
  if (Number(req.headers.get("content-length") ?? 0) > MAX) return Response.json({ error: "الصورة أكبر من 25MB." }, { status: 413 });
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof File) || file.size > MAX) return Response.json({ error: "لم تصل صورة صالحة." }, { status: 400 });
  let out;
  try {
    // Re-encoding drops anything that is not pixels, so only real images get stored.
    const input = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 100_000_000 });
    const { format } = await input.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) throw new Error("format");
    out = await input.rotate().resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer({ resolveWithObject: true });
  } catch {
    return Response.json({ error: "الملف ليس صورة JPG أو PNG أو WebP." }, { status: 415 });
  }
  try {
    return Response.json({ src: await saveImage(out.data), w: out.info.width, h: out.info.height });
  } catch (e) {
    console.error(e);
    return Response.json({ error: "تعذّر حفظ الصورة على السيرفر." }, { status: 500 });
  }
}
