# ابدئي من هنا — تشغيل OTTO على Windows

> هذه الحزمة تحتوي واجهة Next.js وخلفية Laravel وقاعدة بيانات MySQL. يلزم تثبيت المتطلبات على جهازك قبل التشغيل.

## المتطلبات

- PHP 8.3 أو أحدث، مع تفعيل `curl` و`mbstring` و`pdo_mysql` و`fileinfo` و`openssl`.
- Composer 2.
- MySQL 8 أو إصدار متوافق. يمكن استخدام XAMPP إذا كان إصدار PHP فيه 8.3+.
- Node.js 20.9 أو أحدث وnpm.
- اتصال إنترنت أول مرة لتنزيل حزم Composer وnpm.

افتحي PowerShell واختبري:

```powershell
php -v
php -m
composer --version
node -v
npm -v
```

إذا كان PHP أقل من 8.3 أو لم يظهر `pdo_mysql` و`curl` و`mbstring`، أكملي إعداد PHP أولاً. Laravel 13 لا يعمل على PHP أقدم من 8.3.

## أ) إنشاء قاعدة البيانات

1. شغّلي MySQL من XAMPP أو خدمة MySQL.
2. افتحي `http://localhost/phpmyadmin`.
3. اختاري تبويب SQL.
4. افتحي الملف `backend/database/create_database.sql` وانسخي محتواه إلى نافذة SQL ثم نفّذيه.

## ب) إعداد Laravel وMySQL

1. من مجلد المشروع `otto-mvp` انسخي `backend/.env.example` إلى ملف جديد اسمه `backend/.env`.
2. افتحي `backend/.env` وعدّلي القيم التالية بحسب جهازك:

```env
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000
FRONTEND_URL=http://localhost:3000
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=otto
DB_USERNAME=root
DB_PASSWORD=
OPENAI_API_KEY=ضعي_مفتاحك_الجديد_هنا
OPENAI_MODEL=gpt-4o-mini
OTTO_SEED_ADMIN_EMAIL=admin@otto.local
OTTO_SEED_ADMIN_PASSWORD=اختاري_كلمة_مرور_قوية_خاصة_بك
```

3. لا تضعي مفتاح OpenAI في `.env.local` أو في ملفات Next.js. مكانه هو `backend/.env` فقط. لا تشاركي المفتاح في الصور أو المحادثات.
4. افتحي PowerShell في مجلد `otto-mvp` ثم نفّذي:

```powershell
cd backend
composer install
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

اتركي هذه النافذة مفتوحة. افحصي API بفتح `http://127.0.0.1:8000/api/health`، ويجب أن يظهر JSON وفيه `status: ok`.

## ج) تشغيل واجهة Next.js

افتحي نافذة PowerShell ثانية في مجلد `otto-mvp` الرئيسي، أي المجلد الذي يحتوي على `package.json`، ثم نفّذي:

```powershell
Copy-Item .env.example .env.local
npm install
npm run dev
```

اتركي هذه النافذة مفتوحة أيضاً، ثم افتحي `http://localhost:3000`.

## د) تسجيل الدخول الأول

- البريد الافتراضي: `admin@otto.local`.
- كلمة المرور: القيمة التي وضعتيها في `OTTO_SEED_ADMIN_PASSWORD` قبل تشغيل `php artisan migrate --seed`.

## هـ) حسابات الموظفين والمهام

1. سجلي الدخول باختيار **مدير**.
2. افتحي صفحة **الفريق** ثم **إضافة عضو**. أدخلي اسم الموظف وبريده واختاري دوره: `marketing` أو `designer` أو `analyst`.
3. حددي كلمة مرور من 10 أحرف على الأقل، أو اتركي الحقل فارغاً ليولّد OTTO كلمة مرور مؤقتة. انسخي كلمة المرور التي تظهر بعد الحفظ وسلّميها للموظف بطريقة آمنة.
4. يفتح الموظف صفحة OTTO ويختار **موظف** ثم يسجل الدخول بالبريد وكلمة المرور. لا يوجد تسجيل ذاتي مفتوح؛ حساب الموظف ينشئه مدير مساحة العمل.
5. من صفحة **المشاريع** افتحي زر مهام المشروع، ثم أنشئي مهمة وحددي الموظف والموعد والأولوية. تظهر المهمة في لوحة الموظف ضمن المهام المسندة إليه.
6. يستطيع الموظف تحديث حالة المهمة فقط؛ لا يستطيع تعديل تفاصيلها أو حذفها أو رؤية مهام زملائه.

قبل استخدام إسناد المهام على قاعدة البيانات الحالية، شغّلي الملف `APPLY-EMPLOYEE-TASK-MIGRATION-WINDOWS.bat` مرة واحدة. يستخدم إعدادات `backend/.env` الموجودة ويضيف عمود ربط الموظف للمهام دون حذف سجلاتك الحالية أو تغيير إعدادات الذكاء الاصطناعي.

## تذكيرات

- شغّلي Laravel وNext.js في نافذتي Terminal منفصلتين.
- ملفات العملاء تحفظ في مخزن خاص داخل `backend/storage/app/private` ولا تُنشر كرابط عام.
- لا تضعي ملفات `.env` أو مفاتيح API داخل ZIP أو GitHub.
- لا تستخدمي `php artisan migrate:fresh` على قاعدة بيانات تحتوي بيانات تريدين الاحتفاظ بها.
- النشر العام يحتاج HTTPS، ومراجعة المصادقة، وإعداد البريد، والتخزين السحابي، ومزود دفع، وتكاملات Meta/Google بحسب الحاجة.
