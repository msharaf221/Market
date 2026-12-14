# قناوي ماركت — Qanawi Market

متجر إلكتروني مصري (بقالة طازجة)، عربي RTL، Next.js 16 (App Router) + Tailwind 4 + PostgreSQL/Drizzle.

## التشغيل على جهاز جديد

```bash
npm install
cp .env.example .env          # واملا القيم (الجدول تحت)
npx drizzle-kit push          # يبني جداول قاعدة البيانات من drizzle.config.json
npm run dev
```

افتح http://localhost:3000 — لوحة الإدارة على `/admin`.

- `npm run build` ثم `npm run start` للتشغيل الإنتاجي.
- `npm run typecheck` و`npm run lint` قبل أي دمج.

## متغيرات البيئة

| المتغير | إيه هو |
|---|---|
| `DATABASE_URL` | اتصال PostgreSQL (Supabase أو Neon أو محلي) |
| `ADMIN_PASSWORD` | باسورد لوحة الإدارة |
| `ADMIN_SESSION_SECRET` | مفتاح تشفير جلسة الأدمن |
| `SITE_URL` | رابط الموقع بعد النشر (لروابط الدفع والإشعارات) |
| `PAYMOB_AUTH_TOKEN` / `PAYMOB_PRIVATE_KEY` / `PAYMOB_WEBHOOK_SECRET` | مفاتيح الدفع من Paymob |
| `RESEND_API_KEY` / `FROM_EMAIL` | إيميل تأكيد الطلب |
| `ADMIN_WHATSAPP` / `ADMIN_EMAIL` | مستقبل إشعارات الطلبات |

## قاعدة البيانات

- المخطط في `src/` مع `drizzle.config.json`.
- `npx drizzle-kit push` للتطوير المحلي، و`npx drizzle-kit generate` + `migrate` لو عايز سجل تغييرات محفوظ.
- **قبل أي push على قاعدة فيها بيانات حقيقية:** خد نسخة احتياطية (Supabase: Database → Backups، أو `pg_dump`)، وجرّب على قاعدة تجريبية الأول.

## النشر

- Vercel أو أي استضافة Next.js. بعد النشر ظبط `SITE_URL` على الرابط النهائي، وضيف رابط الـwebhook في Paymob.
- الصور في `public/images`، والمتجر بيقراها مباشرة.

## هيكل المشروع

- `src/app` — الصفحات، `/admin`، `/checkout`، `/api`
- `src/app/globals.css` — التصميم والألوان
- `drizzle.config.json` — إعدادات قاعدة البيانات
