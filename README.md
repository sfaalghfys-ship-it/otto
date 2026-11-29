# OTTO Marketing Intelligence — Unified v1.2.0

منصة تشغيل وإدارة التسويق لوكالة تسويق، مع واجهة Next.js، وخلفية Laravel PHP، وقاعدة MySQL. هذه حزمة تطوير محلية (MVP) قابلة للتشغيل بعد إعداد PHP/Composer وMySQL ومفتاح OpenAI. ليست منشورة على الإنترنت وليست جاهزة للإنتاج العام قبل تنفيذ قائمة الإطلاق الواردة أدناه.

## 1) البنية التقنية

- **Frontend:** Next.js 15 + React 19 + TypeScript + Tailwind CSS.
- **Backend API:** Laravel 13 + PHP 8.3 أو أحدث.
- **Database:** MySQL عبر Laravel Eloquent migrations.
- **Authentication:** Laravel Sanctum Bearer Tokens.
- **Private file storage:** Laravel local private disk داخل `backend/storage/app/private`، مع تنزيل الملفات عبر API محمي.
- **AI provider:** OpenAI API من الخادم فقط؛ المفتاح محفوظ في `backend/.env`.
- **Tenant isolation:** كل سجل تشغيلي مرتبط بـ `workspace_id`، مع فحص عضوية مساحة العمل قبل دخول API.

## 2) ما الذي يعمل داخل النسخة

- تسجيل الدخول والخروج والتحقق من جلسة المستخدم عبر Laravel.
- مساحة العمل وأدوار owner/admin/manager/marketing/designer/analyst/client.
- إدارة العملاء وملفاتهم التسويقية والتحليل الأولي بالذكاء الاصطناعي.
- ذاكرة تسويقية مستقلة لكل عميل محفوظة في MySQL، وتُستعاد كسياق للمساعد عند اختيار العميل.
- محادثات ورسائل AI محفوظة في MySQL، مع اختيار الوكيل وسياق العميل.
- وكلاء: general، strategy، research، content، creative، property، ads، growth.
- تسجيل أعداد رموز الإدخال والإخراج، وحساب تكلفة تقديرية فقط عند إدخال أسعار النموذج الحالية في إعدادات Laravel.
- المشاريع والمهام.
- سجلات المحتوى والحملات والعملاء المحتملين والعقارات والمواقع والمالية ضمن جداول السجلات التشغيلية.
- رفع الصور والفيديوهات والوثائق الشائعة إلى تخزين خاص، وتنزيلها عبر صلاحيات API.
- طلبات اعتماد المحتوى ورد العميل بالموافقة أو طلب التعديل.
- بوابة عميل محدودة بملف العميل المربوط بعضوية حسابه.
- لوحة مؤشرات مرتبطة ببيانات MySQL.

## 3) ما الذي يحتاج تكاملات خارجية ولم يُفعّل تلقائياً

- نشر المحتوى إلى Instagram/Facebook أو جدولة النشر عبر Meta: يحتاج Meta Developer App، OAuth، وصلاحيات مراجعة المنصة.
- قراءة حسابات الإعلانات وتعديل الحملات في Meta/Google: تحتاج OAuth وحسابات إعلانية وصلاحيات. النظام لا يغيّر الميزانيات ولا ينشر تلقائياً.
- الدفع والاشتراكات المدفوعة: واجهات الخطط موجودة للتجهيز، لكن بوابة الدفع والتحصيل غير مفعّلة. `OTTO_PUBLIC_SIGNUP_ENABLED=false` افتراضياً.
- التحقق من البريد الإلكتروني ورسائل الدعوة: يحتاج إعداد SMTP/مزود بريد وسياسة دعوات قبل فتح الاستخدام العام.
- تخزين سحابي مثل S3: التخزين المحلي الخاص يعمل؛ التخزين السحابي يحتاج بيانات مزود التخزين وإعداداته.
- بحث المنافسين الحي والبيانات المباشرة: لا يدّعي OTTO أنه اتصل بمصادر مباشرة ما لم تُربط تلك المصادر فعلياً.

## 4) متطلبات التشغيل على Windows

- PHP **8.3 أو أحدث**، مع امتدادات PHP المطلوبة من Laravel، ومنها: Ctype, cURL, DOM, Fileinfo, Filter, Hash, Mbstring, OpenSSL, PCRE, PDO, Session, Tokenizer, XML.
- Composer 2.
- MySQL 8 موصى به، ويمكن تشغيله من XAMPP إذا كان إصدار MySQL متوافقاً.
- Node.js 20.9 أو أحدث + npm.
- VS Code أو محرر مشابه.

تحققي من الأدوات في Terminal:

```powershell
php -v
php -m
composer --version
node -v
npm -v
```

تأكدي أن PHP CLI الذي يظهر في Terminal هو إصدار PHP نفسه الذي يحتوي على `pdo_mysql`, `curl`, `mbstring`, و`fileinfo`. إن كان PHP في XAMPP أقدم من 8.3، حدّثي PHP أو استخدمي بيئة Laravel حديثة قبل متابعة التثبيت.

## 5) إعداد MySQL لأول مرة

1. شغّلي MySQL من XAMPP Control Panel أو خدمة MySQL المثبتة.
2. افتحي phpMyAdmin أو أداة MySQL.
3. نفّذي الملف `backend/database/create_database.sql`، أو أنشئي قاعدة اسمها `otto` بترميز `utf8mb4` وترتيب `utf8mb4_unicode_ci`.
4. افتحي `backend/.env.example` كمرجع، ثم انسخيه إلى `backend/.env`.
5. عدّلي إعدادات قاعدة البيانات حسب جهازك:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=otto
DB_USERNAME=root
DB_PASSWORD=
```

أضيفي مفتاح OpenAI الجديد في `backend/.env` فقط:

```env
OPENAI_API_KEY=sk-your-new-secret-key
OPENAI_MODEL=gpt-4o-mini
```

لا تضعي مفتاح OpenAI داخل `.env.local` الخاص بـ Next.js أو داخل أي ملف `NEXT_PUBLIC_*`. إذا سبق وظهر مفتاحك في صورة أو محادثة، ألغيه من منصة OpenAI وأنشئي مفتاحاً جديداً.

**قبل تشغيل الـ seeder لأول مرة:** غيّري `OTTO_SEED_ADMIN_PASSWORD` في `backend/.env` إلى كلمة مرور قوية وفريدة. بيانات الدخول الافتراضية للحساب المزروع هي البريد الموجود في `OTTO_SEED_ADMIN_EMAIL` وكلمة المرور التي تحددينها في `OTTO_SEED_ADMIN_PASSWORD`. لا تستخدمي القيم الافتراضية على خادم عام.

## 6) تثبيت وتشغيل Laravel API

من VS Code افتحي Terminal في مجلد `otto-mvp` ثم:

```powershell
cd backend
copy .env.example .env
```

إذا أنشأتِ `.env` يدوياً مسبقاً، لا تستبدليه؛ احتفظي بإعداداتك. بعد ضبط `.env` وتشغيل MySQL:

```powershell
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

يفترض أن يعمل فحص API على:

`http://127.0.0.1:8000/api/health`

ويجب أن يعيد JSON بحالة `ok`.

يوجد أيضاً ملف مساعد `SETUP-BACKEND-WINDOWS.bat`، لكنه يتطلب أن تكون PHP وComposer في PATH وأن تكون إعدادات `backend/.env` وقاعدة MySQL جاهزة. شغّليه بعد قراءة هذا الدليل.

## 7) تثبيت وتشغيل Next.js

افتحي Terminal ثانية من مجلد `otto-mvp` الرئيسي (المجلد الذي يحتوي على `package.json`):

```powershell
copy .env.example .env.local
npm install
npm run dev
```

في `.env.local` تأكدي من وجود:

```env
NEXT_PUBLIC_OTTO_API_URL=http://127.0.0.1:8000/api
```

افتحي:

`http://localhost:3000`

اتركي نافذتي Terminal مفتوحتين: الأولى لـ Laravel على المنفذ 8000 والثانية لـ Next.js على المنفذ 3000. يوجد ملفا تشغيل اختياريان `START-API-WINDOWS.bat` و`START-FRONTEND-WINDOWS.bat`.

## 8) الدخول الأول وإنشاء حساب العميل

- حساب المالك الأول يُنشأ من `DatabaseSeeder` باستخدام البريد وكلمة المرور المحددين في `backend/.env`.
- بعد تسجيل الدخول، أضيفي العملاء من صفحة Clients.
- أنشئي حساب العميل من صفحة Team باختيار الدور `client` وربطه بملف العميل. تظهر كلمة مرور مؤقتة مرة واحدة عند إنشاء الحساب؛ انسخيها وسلّميها للعميل عبر قناة آمنة.
- حساب العميل يرى بوابة العميل والملف المربوط بعضويته فقط؛ لا تظهر له صفحات CRM الداخلية أو مساحة AI الخاصة بالوكالة.

## 9) بنية قاعدة البيانات

تُنشئ Laravel migrations الجداول التالية داخل MySQL:

- `workspaces`, `users`, `workspace_user`, `personal_access_tokens`
- `clients`, `client_memories`
- `projects`, `tasks`, `workspace_records`
- `content_approvals`, `assets`
- `ai_conversations`, `ai_messages`, `ai_usage_logs`
- `subscriptions`, `audit_logs`

لتطبيق التغييرات لاحقاً بعد استلام تحديث قاعدة بيانات جديد:

```powershell
cd backend
php artisan migrate
```

لا تنفذي `migrate:fresh` على قاعدة فيها بيانات تريدين الاحتفاظ بها، لأنه يحذف الجداول والبيانات ثم يعيد إنشاءها.

## 10) API المختصر

كل المسارات التالية ضمن `/api`، وتتطلب Bearer Token ما عدا الخطط والتسجيل العام والصحة:

- `/health`
- `/auth/login`, `/auth/me`, `/auth/logout`
- `/dashboard`, `/subscription`, `/team`
- `/clients`, `/clients/{id}/memory`, `/clients/analyze`
- `/projects`, `/projects/{id}/tasks`
- `/records/{module}` لوحدات content/campaigns/leads/real-estate/websites/finance
- `/files` و`/files/{id}/download`
- `/approvals` و`/portal/approvals`
- `/ai/status`, `/ai/assist`, `/ai/usage`, `/ai/conversations`
- `/portal/overview`, `/portal/files`
- `/saas/plans`, `/saas/register` (التسجيل العام مغلق افتراضياً)

## 11) التخزين والنسخ الاحتياطي

الملفات تحفظ في `backend/storage/app/private` ولا تُعرض كرابط عام. تنزيل الملفات يمر عبر Laravel ويعيد فحص مساحة العمل والعميل. خذي نسخاً احتياطية دورية من MySQL ومن مجلد `backend/storage/app/private` مع حماية النسخ الاحتياطية. لا تنقلي هذا المجلد إلى `public`.

## 12) التحقق البرمجي الذي أُجري على حزمة التسليم

- اجتاز كل ملف PHP فحص `php -l` في بيئة إعداد الحزمة.
- اجتازت ملفات TypeScript/TSX فحص تحويل الصياغة (syntax transpilation). هذا ليس بديلاً عن `npm run build` أو فحص الأنواع الكامل.
- ملفات JSON صالحة.
- لم يُرفق أي ملف `.env` أو مفتاح API أو مجلد `vendor` أو `node_modules` في ملف ZIP.
- لم يكن Composer أو خادم MySQL متاحاً في بيئة إعداد الحزمة؛ لذلك يجب تنفيذ `composer install` وتشغيل migrations على جهاز التطوير قبل اعتبار قاعدة البيانات مختبرة فعلياً.

## 13) فحوصات ما قبل الإنتاج

- تغيير مفاتيح OpenAI التي كُشفت سابقاً.
- استخدام كلمات مرور قوية وتفعيل التحقق من البريد الإلكتروني.
- نقل الملفات إلى تخزين خاص دائم مثل S3 إن كان النشر متعدد الخوادم.
- إعداد HTTPS وCORS على نطاقات الإنتاج فقط.
- مراجعة سياسة رموز Sanctum وتخزينها الآمن (الواجهة الحالية تحفظ Bearer token في localStorage؛ يلزم تقييمها واستبدالها بكوكيز آمنة HttpOnly عند الإطلاق العام).
- إعداد نسخ احتياطي واستعادة واختبارات اختراق/صلاحيات متعددة المساحات.
- ربط OAuth لميتا وجوجل وبوابة دفع قبل تفعيل النشر والحملات والاشتراكات.
- ضبط أسعار الرموز الحالية في `OPENAI_INPUT_COST_PER_MILLION` و`OPENAI_OUTPUT_COST_PER_MILLION` إن أردتِ تقدير التكلفة؛ اتركيها فارغة بدلاً من عرض تكلفة غير موثقة.

## 13) ما الذي تم اختباره في حزمة التسليم

- فحص صياغة PHP باستخدام `php -l` لجميع ملفات Backend.
- التحقق من JSON الخاص بـ `package.json` و`composer.json`.
- فحص صياغة TypeScript/TSX عبر TypeScript transpile.
- لم يتم تنفيذ `composer install` أو تشغيل migrations فعلياً في بيئة تجهيز الحزمة لعدم توفر Composer واتصال الحزم فيها. لذلك يلزم تنفيذ خطوات الإعداد أعلاه على جهازك، ثم اختبار اتصال MySQL والـ API عملياً.
