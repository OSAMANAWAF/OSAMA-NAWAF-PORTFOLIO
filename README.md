# موقع أسامة نواف

Next.js 16، عربي وإنجليزي، مع لوحة تحكم على `/admin`.

## التشغيل على جهازك

```bash
npm install
cp .env.example .env.local
# عبّي ADMIN_PASSWORD و SESSION_SECRET داخل .env.local
npm run dev
```

الموقع: http://localhost:3000  
اللوحة: http://localhost:3000/admin

## النشر

GitHub Pages ما بيشغّل هذا المشروع، لأن لوحة التحكم بدها سيرفر.

**Vercel:** اربط الريبو، أنشئ Blob store بوصول Public واربطه بالمشروع (بيضيف `BLOB_READ_WRITE_TOKEN` لحاله)، وحط `ADMIN_PASSWORD` و `SESSION_SECRET` و `SITE_URL` بمتغيرات البيئة. بدون Blob اللوحة ما بتقدر تحفظ هناك. بعد النشر جرّب تعديل ورفع صورة قبل ما تسلّم الموقع.

**VPS:** `npm ci && npm run build && npm start` ورا nginx مع HTTPS. حط `DATA_DIR` على مجلد ثابت خارج المشروع وخذ منه نسخ احتياطية. زيد `client_max_body_size 25m;` بإعداد nginx.

## وين ألاقي الأشياء

| الملف | شو فيه |
| --- | --- |
| `app/theme.css` | ألوان الموقع والخط، الفاتح والداكن |
| `app/(site)/site.css` | توزيع الصفحات |
| `app/(site)/[lang]` | صفحات الموقع |
| `app/admin` | لوحة التحكم |
| `lib/i18n.ts` | نصوص الأزرار والعناوين بالعربي والإنجليزي |
| `lib/store.ts` | حفظ المحتوى والصور |
| `content/seed.json` | المحتوى الأولي، بيُستخدم لحد أول حفظ من اللوحة |

صور نسخة النشر موجودة في مجلد assets. أوامر npm تفكّها تلقائياً داخل public قبل التشغيل أو البناء.
