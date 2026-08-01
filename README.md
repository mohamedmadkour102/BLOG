# ظلال على الطريق — موقع رواية عربية

موقع ويب عربي لقراءة وإدارة رواية، مع لوحة إدارة جاهزة عبر **Decap CMS**، وتصدير الرواية كاملة إلى ملف **Microsoft Word (DOCX)** بتنسيق يشبه الرواية المطبوعة.

---

## 1. وصف المشروع

المشروع يتيح:

- للقارئ: قراءة الفصول المنشورة والتنقل بينها وتصدير الرواية إلى Word.
- للكاتب/المدير: إدارة الفصول من `/admin` عبر Decap CMS دون بناء لوحة مخصصة.

المحتوى يُحفظ كملفات Markdown داخل المستودع على GitHub. عند النشر على Vercel، أي Commit جديد يعيد بناء الموقع تلقائيًا.

---

## 2. فكرة المشروع

```
الكاتب → /admin → تسجيل الدخول → إضافة/تعديل فصل → Publish
  → Commit على GitHub → Vercel Build → ظهور الفصل على الموقع

القارئ → الموقع → قراءة الفصول → تصدير الرواية إلى Word
```

---

## 3. التقنيات المستخدمة

| التقنية | الاستخدام |
|---------|-----------|
| Next.js (App Router) | إطار الموقع |
| TypeScript | أمان الأنواع |
| Tailwind CSS | التنسيق |
| Decap CMS | لوحة الإدارة |
| Markdown + gray-matter | تخزين الفصول |
| react-markdown + rehype-sanitize | عرض آمن للمحتوى |
| docx | توليد ملفات Word |
| GitHub | مصدر المحتوى |
| Vercel | الاستضافة والنشر |

**لا يستخدم المشروع:** قاعدة بيانات، Supabase، Firebase، Backend منفصل، أو خدمات مدفوعة.

---

## 4. هيكل المشروع

```
├── app/                    # صفحات Next.js (App Router)
├── components/             # مكونات الواجهة
├── content/
│   ├── novel/settings.json # إعدادات الرواية
│   └── chapters/           # ملفات الفصول (Markdown)
├── lib/                    # منطق القراءة والتصدير
├── types/                  # أنواع TypeScript
├── public/admin/           # واجهة وإعدادات Decap CMS
├── .env.example
└── README.md
```

---

## 5. التثبيت

```bash
npm install
```

---

## 6. التشغيل محليًا

```bash
npm run dev
```

ثم افتح:

- الموقع: [http://localhost:3000](http://localhost:3000)
- لوحة الإدارة: [http://localhost:3000/admin](http://localhost:3000/admin)

---

## 7. أوامر المشروع

| الأمر | الوصف |
|--------|--------|
| `npm run dev` | تشغيل بيئة التطوير |
| `npm run build` | بناء الإنتاج |
| `npm run start` | تشغيل البناء محليًا |
| `npm run lint` | فحص ESLint |

---

## 8–11. تغيير بيانات الرواية

عدّل الملف الواحد:

`content/novel/settings.json`

```json
{
  "title": "اسم الرواية",
  "author": "اسم الكاتب",
  "description": "نبذة مختصرة عن الرواية.",
  "copyright": "جميع الحقوق محفوظة.",
  "language": "ar"
}
```

- **اسم الرواية** → `title`
- **اسم الكاتب** → `author`
- **الوصف** → `description`
- **الحقوق** → `copyright`

---

## 12. مكان حفظ الفصول

```
content/chapters/
```

مثال اسم ملف: `001-chapter-001.md` أو `1-chapter-001.md`

---

## 13. إضافة فصل يدويًا

أنشئ ملفًا جديدًا داخل `content/chapters/` بهذا الشكل:

```markdown
---
title: "عنوان الفصل"
slug: "chapter-005"
chapterNumber: 5
published: true
---

نص الفصل هنا...
```

ثم احفظ الملف. بعد `npm run dev` أو بعد نشر Commit على Vercel سيظهر الفصل إن كان `published: true`.

---

## 14. استخدام Decap CMS

1. افتح [http://localhost:3000/admin](http://localhost:3000/admin)
2. سجّل الدخول (انظر قسم المصادقة أدناه)
3. اختر مجموعة **فصول الرواية**
4. أضف فصلًا أو عدّل فصلًا موجودًا
5. اضبط: العنوان، الرابط المختصر، رقم الفصل، حالة النشر، المحتوى
6. اضغط **Publish / نشر**

### التطوير المحلي بدون GitHub

في `public/admin/config.yml` يوجد:

```yaml
local_backend: true
```

شغّل خادم Decap المحلي في طرفية ثانية:

```bash
npm run cms
```

ثم افتح `/admin` — ستُحفظ التعديلات مباشرة في ملفات المشروع محليًا بدون OAuth.

> **مهم:** بدون `npm run cms` قد تظهر صفحة بيضاء أو تبقى على Loading configuration.

---

## 15–17. إعداد GitHub Authentication و OAuth

**مهم:** متصفح Decap CMS **لا يستطيع** عمل Commit إلى GitHub مباشرة بدون طبقة مصادقة OAuth. هذا سلوك متوقع وليس خللًا في المشروع.

### لماذا OAuth Proxy؟

GitHub OAuth يتطلب `Client Secret` يجب أن يبقى على الخادم، لا في المتصفح ولا داخل `config.yml` العام.

### الخطوات

#### أ) إنشاء GitHub OAuth App

1. GitHub → **Settings** → **Developer settings** → **OAuth Apps** → **New OAuth App**
2. Application name: اسم مناسب (مثل `Arabic Novel CMS`)
3. Homepage URL: رابط موقعك (مثل `https://your-site.vercel.app`)
4. Authorization callback URL:  
   `https://YOUR-OAUTH-PROXY/callback`  
   (حسب عنوان الـ proxy الذي ستنشئه)

#### ب) تشغيل OAuth Proxy مجاني

اختر أحد الحلول المجانية مفتوحة المصدر، مثل:

- [vencax/netlify-cms-github-oauth-provider](https://github.com/vencax/netlify-cms-github-oauth-provider)
- أو أي proxy متوافق مع Decap/Netlify CMS

انشر الـ proxy على خدمة مجانية (مثل Render / Railway / Fly.io ضمن الخطة المجانية) مع متغيرات البيئة:

```
OAUTH_CLIENT_ID=...
OAUTH_CLIENT_SECRET=...
```

**لا تضع هذه القيم داخل مستودع الرواية.**

#### ج) تحديث `config.yml`

في `public/admin/config.yml`:

```yaml
backend:
  name: github
  repo: your-github-username/your-repo-name
  branch: main
  base_url: https://your-oauth-proxy.example.com
  auth_endpoint: /auth
```

#### د) متغيرات البيئة (اختياري للتوثيق/التوسعة)

انسخ `.env.example` إلى `.env.local`:

```bash
cp .env.example .env.local
```

```
NEXT_PUBLIC_GITHUB_OWNER=your-github-username
NEXT_PUBLIC_GITHUB_REPO=your-repo-name
NEXT_PUBLIC_GITHUB_BRANCH=main
NEXT_PUBLIC_OAUTH_BASE_URL=https://your-oauth-proxy.example.com
NEXT_PUBLIC_SITE_URL=https://your-site.vercel.app
```

> القيم الحساسة (`OAUTH_CLIENT_SECRET`) توضع فقط في إعدادات خادم الـ OAuth Proxy، وليس في مشروع Next.js هذا إن لم يكن يستضيف الـ proxy بنفسه.

---

## 18. رفع المشروع إلى GitHub

```bash
git init
git add .
git commit -m "Initial commit: Arabic novel site with Decap CMS and DOCX export"
git branch -M main
git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
git push -u origin main
```

---

## 19. النشر على Vercel

1. ادخل إلى [vercel.com](https://vercel.com)
2. Import المستودع من GitHub
3. Framework Preset: **Next.js**
4. أضف `NEXT_PUBLIC_SITE_URL` إن رغبت
5. Deploy

---

## 20. النشر التلقائي

عند حفظ فصل من Decap CMS:

1. يُنشأ Commit في GitHub داخل `content/chapters/`
2. Vercel يكتشف التغيير
3. يعمل Build و Deploy تلقائيًا
4. يظهر الفصل المنشور على الموقع

---

## 21. كيف تُحفظ الفصول

كل فصل = ملف Markdown مع Front Matter:

| الحقل | الوصف |
|--------|--------|
| `title` | عنوان الفصل |
| `slug` | الرابط (`/chapters/[slug]`) |
| `chapterNumber` | رقم الترتيب (صحيح وفريد) |
| `published` | إن كان `false` يُخفى من الموقع والتصدير |
| `body` | محتوى Markdown |

الفصول تُرتب تصاعديًا حسب `chapterNumber` وليس أبجديًا.

---

## 22–29. تصدير Word ومواصفات الملف

اضغط زر **تصدير الرواية إلى Word** من:

- الصفحة الرئيسية
- صفحة الفصول
- صفحة قراءة الفصل

يتم جمع الفصول ذات `published: true` فقط، بالترتيب، وتوليد ملف DOCX في المتصفح عبر مكتبة `docx` (بدون Microsoft API أو خدمة مدفوعة).

### المواصفات النهائية

| الخاصية | القيمة |
|---------|--------|
| مقاس الصفحة | 5.5 × 8.5 بوصة (7920 × 12240 TWIPS) |
| الاتجاه | Portrait |
| اتجاه النص | RTL |
| لغة المستند | Arabic (`ar-SA`) |
| الهامش العلوي/السفلي | 0.75" (1080 TWIPS) |
| الهامش الداخلي (يمين في RTL) | 0.9" (1296 TWIPS) |
| الهامش الخارجي (يسار في RTL) | 0.65" (936 TWIPS) |
| الخط | Arial (قابل للتغيير من ثابت واحد في `lib/word-export.ts`) |
| حجم النص | 14 pt (`size: 28`) |
| محاذاة الفقرات | Justified |
| تباعد السطور | ~1.3 |
| مسافة أول السطر | 0.25" (ما عدا أول فقرة بعد عنوان الفصل) |
| صفحة عنوان | اسم الرواية + الكاتب + حقوق النشر |
| ترقيم الصفحات | أسفل الصفحة، في المنتصف، يبدأ بعد صفحة العنوان |
| رأس الصفحة | اسم الرواية (في صفحات المحتوى فقط) |
| فاصل الصفحات | بين كل فصل |

يدعم التصدير تحويل Markdown إلى عناصر Word: فقرات، عناوين، عريض، مائل، قوائم، اقتباسات.

---

## 30. القيود المعروفة

1. **مصادقة GitHub لـ Decap** تحتاج OAuth Proxy خارجيًا (أو `decap-server` محليًا). المشروع مجهّز لذلك لكنه لا يستضيف الـ proxy تلقائيًا.
2. **هوامش Mirror (داخل/خارج متناوبة)** غير مدعومة بشكل كامل في `docx`؛ استُخدمت هوامش يمين/يسار ثابتة مناسبة لـ RTL.
3. **ترقيم الصفحات** يعتمد على حقول Word (`PageNumber`)؛ يظهر بشكل صحيح عند الفتح في Microsoft Word.
4. **الخط Arial** مختار للتوافق مع Windows؛ غيّره من `FONT_FAMILY` في `lib/word-export.ts` إن رغبت.
5. ملف Markdown تالف أو Front Matter ناقص يُتخطى مع تحذير في السجلات ولا يكسر الموقع.
6. أرقام الفصول أو الـ slug المكررة: يُقبل الملف الأول ويُتخطى المكرر.

---

## 31. حل المشاكل الشائعة

| المشكلة | الحل |
|---------|------|
| `/admin` فارغ أو أبيض | شغّل `npm run cms` ثم حدّث الصفحة بـ Ctrl+F5 |
| لا يمكن تسجيل الدخول إلى CMS | أعد إعداد OAuth Proxy و `base_url` / `repo` |
| التعديلات لا تُحفظ محليًا | شغّل `npm run cms` مع `local_backend: true` |
| فصل لا يظهر في الموقع | تحقق من `published: true` وأعد البناء |
| فشل تصدير Word | افتح Console، تأكد من وجود فصول منشورة |
| أخطاء البناء | نفّذ `npm run lint` و `npm run build` وراجع الرسائل |

---

## الترخيص

المحتوى التجريبي للعرض فقط. عدّل `copyright` في `settings.json` حسب رغبتك.
