# MTH Construction & Erection — কর্পোরেট ওয়েবসাইট ও GitHub-ভিত্তিক CMS

**MTH Construction & Erection** (আনোয়ারা, চট্টগ্রাম, বাংলাদেশ)-এর অফিশিয়াল কর্পোরেট ওয়েবসাইট ও নিরাপদ অ্যাডমিন প্যানেল। এই প্রজেক্টটি **React + Vite + Tailwind CSS + Cloudflare Pages Functions + GitHub REST API** আর্কিটেকচারে তৈরি, যেখানে কোনো আলাদা পেইড ডাটাবেস ছাড়াই সমস্ত কনটেন্ট এবং ছবি সরাসরি GitHub রিপোজিটরিতে সেভ হয়।

---

## ১. প্রজেক্ট স্ট্রাকচার (Project Structure)

```text
├── content/
│   └── site-data.json              # ওয়েবসাইটের মূল দ্বিভাষিক (EN/BN) কনটেন্ট ও কনফিগারেশন
├── public/
│   ├── assets/aistudio/            # অফিশিয়াল লোগো, চেয়ারম্যানের ছবি ও ভিজিটিং কার্ড রেফারেন্স
│   ├── content/site-data.json      # স্ট্যাটিক ফলব্যাক কনটেন্ট (অ্যাডমিন সেভ করলে অটো-সিঙ্ক হয়)
│   ├── images/                     # ডিফল্ট হিরো, সেবা ও নমুনা প্রকল্পের ছবি
│   ├── uploads/                    # অ্যাডমিন প্যানেল থেকে আপলোড করা কাস্টম ছবি
│   ├── _redirects                  # Cloudflare Pages SPA রাউটিং নিয়ম
│   ├── robots.txt                  # সার্চ ইঞ্জিন ক্রলার নির্দেশিকা
│   └── sitemap.xml                 # সাইটম্যাপ
├── functions/                      # Cloudflare Pages Functions (সার্ভারলেস API রাউট)
│   ├── api/
│   │   ├── content.ts              # GET /api/content — GitHub/স্ট্যাটিক থেকে লাইভ ডাটা পড়া
│   │   └── admin/
│   │       ├── login.ts            # POST /api/admin/login — পাসওয়ার্ড যাচাই ও HttpOnly সেশন কুকি
│   │       ├── session.ts          # GET /api/admin/session — সেশন যাচাই
│   │       ├── logout.ts           # POST /api/admin/logout — সেশন বাতিল
│   │       ├── save.ts             # POST /api/admin/save — GitHub-এ কনটেন্ট কমিট করা
│   │       └── upload.ts           # POST /api/admin/upload — ছবি GitHub /public/uploads/-এ আপলোড
│   └── lib/                        # নিরাপত্তা (HMAC, CSRF, URL যাচাই) ও GitHub API হেল্পার
├── src/
│   ├── components/                 # Navbar, Hero, Services, Projects, Chairman, Footer, SpotlightCard, WhatsApp
│   ├── lib/                        # API ক্লায়েন্ট, WebP ইমেজ অপ্টিমাইজার, WhatsApp লিংক হেল্পার, i18n
│   ├── pages/                      # Home, About, Services, Projects, Chairman, Contact, AdminPage
│   └── types/site.ts               # সম্পূর্ণ TypeScript কনটেন্ট স্কিমা
├── .dev.vars.example               # লোকাল Cloudflare সিক্রেট কনফিগারেশন টেমপ্লেট
├── wrangler.toml                   # Cloudflare Pages কনফিগারেশন
├── ASSET_CREDITS.md                # স্টক ছবির সোর্স ও লাইসেন্স তথ্য
└── index.html                      # SEO, OpenGraph ও Schema.org JSON-LD মেটাডাটা
```

---

## ২. লোকাল ডেভেলপমেন্ট ও প্রিভিউ (Local Development)

প্রথমে নোড প্যাকেজ ইনস্টল করুন:

```bash
npm install
```

### শুধুমাত্র ফ্রন্টএন্ড প্রিভিউ (Vite Dev Server):
```bash
npm run dev
```
> **নোট:** শুধু `npm run dev` চালালে স্ট্যাটিক প্রিভিউ চালু হবে (`/api/*` Cloudflare Functions চলবে না)। অ্যাডমিন প্যানেলের লাইভ লগইন ও GitHub সেভ টেস্ট করতে চাইলে নিচের `wrangler pages dev` পদ্ধতি ব্যবহার করুন।

### সম্পূর্ণ ফুল-স্ট্যাক লোকাল প্রিভিউ (Cloudflare Wrangler):
১. `.dev.vars.example` কপি করে `.dev.vars` ফাইল তৈরি করুন (`.dev.vars` কখনোই GitHub-এ পুশ করবেন না):
```bash
cp .dev.vars.example .dev.vars
```
২. `.dev.vars` ফাইলে আপনার টেস্ট `ADMIN_PASSWORD`, `SESSION_SECRET`, `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, `GITHUB_BRANCH` বসান।
৩. বিল্ড করে Wrangler দিয়ে লোকাল সার্ভার চালান:
```bash
npm run build
npx wrangler pages dev dist --port 3000
```

---

## ৩. GitHub রিপোজিটরি কানেকশন ও Token তৈরি

অ্যাডমিন প্যানেল থেকে পরিবর্তনগুলো স্থায়ীভাবে সেভ করার জন্য একটি GitHub Fine-Grained Personal Access Token প্রয়োজন:

1. আপনার কোড একটি **GitHub Repository**-তে পুশ করুন।
2. GitHub-এ গিয়ে **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token** নির্বাচন করুন।
3. **Repository access** অংশে **Only select repositories** বেছে নিয়ে শুধুমাত্র আপনার MTH ওয়েবসাইটের রিপোজিটরিটি সিলেক্ট করুন।
4. **Permissions → Repository permissions** থেকে **Contents** পারমিশনকে **Read and write** করুন (অন্য কোনো বাড়তি পারমিশনের প্রয়োজন নেই)।
5. জেনারেট হওয়া টোকেনটি নিরাপদ স্থানে কপি করে রাখুন।

---

## ৪. Cloudflare Pages সেটআপ

1. **Cloudflare Dashboard**-এ লগইন করে **Workers & Pages → Create → Pages → Connect to Git** নির্বাচন করুন।
2. আপনার GitHub অ্যাকাউন্ট ও MTH রিপোজিটরি সিলেক্ট করুন।
3. Build settings নিচের মতো সেট করুন:
   - **Framework preset**: `Vite` (অথবা `None`)
   - **Production branch**: `main`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
4. প্রজেক্টের `functions/` ফোল্ডারটি Cloudflare Pages স্বয়ংক্রিয়ভাবে `/api/*` এন্ডপয়েন্ট হিসেবে ডিটেক্ট ও ডিপ্লয় করবে।

---

## ৫. Cloudflare Environment Variables ও Secrets সেটআপ

Cloudflare Dashboard → আপনার Pages প্রজেক্ট → **Settings → Environment variables**-এ গিয়ে **Production** (এবং চাইলে Preview)-এর জন্য নিচের ভেরিয়েবলগুলো যোগ করুন:

| ভেরিয়েবলের নাম | ধরন | বিবরণ |
| :--- | :--- | :--- |
| `ADMIN_PASSWORD` | **Encrypt (Secret)** | `/admin` লগইনের শক্তিশালী পাসওয়ার্ড |
| `SESSION_SECRET` | **Encrypt (Secret)** | ন্যূনতম ৬৪-অক্ষরের র‍্যান্ডম হেক্স কী (যেমন: `openssl rand -hex 32`) |
| `GITHUB_TOKEN` | **Encrypt (Secret)** | ধাপ ৩-এ তৈরি করা Fine-Grained GitHub Token |
| `GITHUB_OWNER` | Plaintext | আপনার GitHub ইউজারনেম বা অর্গানাইজেশনের নাম |
| `GITHUB_REPO` | Plaintext | আপনার GitHub রিপোজিটরির নাম |
| `GITHUB_BRANCH` | Plaintext | মূল ব্রাঞ্চের নাম (সাধারণত `main`) |

> ভেরিয়েবল যোগ বা পরিবর্তন করার পর **Deployments** ট্যাব থেকে একটি নতুন **Retry deployment** বা Git পুশ করলে নতুন এনভায়রনমেন্ট ভেরিয়েবল কার্যকর হবে।

---

## ৬. অ্যাডমিন প্যানেল লগইন (`/admin`)

- ওয়েবসাইটের শেষে `/admin` যুক্ত করে (যেমন: `https://yourdomain.com/admin`) অ্যাডমিন লগইন পেজে যান।
- `ADMIN_PASSWORD` দিয়ে লগইন করুন। পাসওয়ার্ডটি কেবল সার্ভারে যাচাই হয় এবং ব্রাউজারে কোনো গোপন কী বা টোকেন পাঠানো হয় না।
- সফল লগইনের পর সার্ভার থেকে **HttpOnly, Secure, SameSite** HMAC-সাইনড সেশন কুকি ইস্যু হয় (১২ ঘণ্টার জন্য বৈধ)।
- **গুরুত্বপূর্ণ:** ব্রাউজারে অ্যাডমিন প্যানেলে কোনো পরিবর্তন করার পর উপরে বা নিচে থাকা **"Save All Changes to GitHub"** বাটনে ক্লিক করতে হবে। শুধু ফিল্ড এডিট করলে তা লাইভ হয় না।

---

## ৭. ওয়েবসাইটের তথ্য, সেবা, প্রকল্প ও ভাষা (EN/BN) সম্পাদনা

অ্যাডমিন প্যানেলের বাম পাশের মেনু ব্যবহার করে আপনি নিচের সব অংশ আলাদা আলাদাভাবে নিয়ন্ত্রণ করতে পারবেন:

1. **Company Info**: কোম্পানির নাম, ট্যাগলাইন, প্রতিষ্ঠা সাল (খালি রাখলে পাবলিক সাইটে লুকানো থাকবে), ঠিকানা, ওভারভিউ ও Core Values।
2. **Chairman Profile**: চেয়ারম্যানের নাম (`Engr. Md. Tuhin`), পদবি, শিক্ষাগত যোগ্যতা (`BSc in Civil Engineer (MIEB)`), প্রোফাইল ছবি, ও বার্তা।
3. **Contact Details**: অফিস ও চেয়ারম্যানের ফোন নম্বর, ইমেইল, Google Maps এম্বেড বা লোকেশন লিংক ও অফিসের সময়।
4. **WhatsApp Integration**: কেন্দ্রীয় WhatsApp নম্বর (দেশ কোডসহ, যেমন `8801722676477`), ডিফল্ট মেসেজ ও ফ্লোটিং বাটন অন/অফ। এই একটি জায়গা থেকে নম্বর পরিবর্তন করলে Hero, Contact, Footer এবং ভাসমান WhatsApp বাটন সব জায়গায় নম্বর আপডেট হবে।
5. **Hero & Homepage**: হিরো শিরোনাম, উপ-শিরোনাম, CTA বাটন, ব্যানার ছবি এবং ৬ ধাপের কাজের প্রক্রিয়া।
6. **Services Management**: নতুন নির্মাণ সেবা যোগ, সম্পাদনা, লুকানো/প্রকাশ করা ও সিরিয়াল পরিবর্তন করা।
7. **Projects Management**: নতুন প্রকল্প যোগ করা, ক্যাটাগরি ফিল্টার, একাধিক ছবি ও *"Illustrative Imagery"* ব্যাজ নিয়ন্ত্রণ।
8. **Branding & Logos**: কোম্পানি লোগো, ব্রাউজার Favicon ও ব্র্যান্ড রঙ।
9. **SEO & Metadata**: পেজ টাইটেল, মেটা ডেসক্রিপশন ও OpenGraph প্রিভিউ ছবি।
10. **General Settings**: ডিফল্ট ভাষা (English / বাংলা), ভাষা সুইচার অন/অফ, এবং `content/site-data.json` এক্সপোর্ট/রিসেট।

প্রতিটি টেক্সট ফিল্ডের পাশেই **English** ও **বাংলা** ট্যাব থাকে, ফলে দুটি ভাষার কনটেন্ট সহজেই আপডেট করা যায়।

---

## ৮. ছবি অপ্টিমাইজেশন ও আপলোড/পরিবর্তনের নিয়ম

- অ্যাডমিন প্যানেল থেকে কোনো ছবি আপলোড করলে ব্রাউজার নিজেই ছবিটিকে **WebP ফরম্যাটে** (সর্বোচ্চ ১৬০০px প্রশস্ততা, ব্যালান্সড কোয়ালিটি) অপ্টিমাইজ ও রিসাইজ করে নেয়, যাতে ওয়েবসাইট দ্রুত লোড হয়।
- অ্যাডমিন প্যানেল ছবিটি সরাসরি GitHub রিপোজিটরির `public/uploads/` ফোল্ডারে কমিট করে দেয় এবং URL-টি স্বয়ংক্রিয়ভাবে ফিল্ডে বসিয়ে দেয়।
- **নমুনা ছবি পরিবর্তন:** বর্তমানে প্রকল্প গ্যালারিতে থাকা ৪টি ছবি নমুনা (*Illustrative Construction Imagery*) হিসেবে দেওয়া আছে। আপনার কোম্পানির আসল প্রকল্পের ছবি তুললে অ্যাডমিন প্যানেলের **Projects Management** থেকে সেগুলো আপলোড করুন এবং `Mark as Illustrative Sample Imagery` টিক চিহ্নটি তুলে দিন।
- **ডিপ্লয়মেন্ট সময়:** নতুন ছবি বা কনটেন্ট GitHub-এ কমিট হওয়ার পর Cloudflare Pages-এর স্বয়ংক্রিয় বিল্ড সম্পন্ন হতে সাধারণত **৩০–৯০ সেকেন্ড** সময় লাগে।

---

## ৯. ডিপ্লয়মেন্ট ও কাস্টম ডোমেইন সেটআপ

1. **Production Build যাচাই:** যেকোনো পরিবর্তনের আগে নিশ্চিত হোন `npm run build` এবং `npm run lint` কোনো ত্রুটি ছাড়াই সম্পন্ন হচ্ছে।
2. **স্বয়ংক্রিয় ডিপ্লয়মেন্ট:** `main` ব্রাঞ্চে যেকোনো কোড পুশ বা অ্যাডমিন সেভ হলে Cloudflare Pages স্বয়ংক্রিয়ভাবে নতুন ভার্সন লাইভ করবে।
3. **Custom Domain যুক্ত করা:**
   - Cloudflare Pages ড্যাশবোর্ডে **Custom domains → Set up a custom domain** ক্লিক করুন।
   - আপনার ডোমেইন নাম (যেমন: `mthconstructionbd.com` এবং `www.mthconstructionbd.com`) লিখুন।
   - ডোমেইনটি Cloudflare DNS-এ থাকলে অটোমেটিক CNAME রেকর্ড ও ফ্রি SSL সার্টিফিকেট চালু হয়ে যাবে। বাইরে থাকলে প্রদত্ত CNAME রেকর্ড আপনার ডোমেইন প্রোভাইডারের DNS প্যানেলে যোগ করুন।
