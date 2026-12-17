import { isAdmin } from "@/lib/auth";
import { ConflictError, saveContent } from "@/lib/store";
import { contentSchema } from "@/lib/types";

export async function PUT(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "انتهت الجلسة. سجّل الدخول من جديد بنافذة ثانية ثم احفظ." }, { status: 401 });
  const parsed = contentSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return Response.json({ error: `${issue.message} (${issue.path.join(" › ")})` }, { status: 400 });
  }
  try {
    return Response.json({ rev: await saveContent(parsed.data) });
  } catch (e) {
    if (e instanceof ConflictError) return Response.json({ error: "المحتوى تعدّل من نافذة ثانية. حدّث الصفحة لتشوف آخر نسخة قبل ما تحفظ." }, { status: 409 });
    console.error(e);
    return Response.json({ error: "تعذّر الحفظ على السيرفر. راجع صلاحيات مجلد البيانات." }, { status: 500 });
  }
}
