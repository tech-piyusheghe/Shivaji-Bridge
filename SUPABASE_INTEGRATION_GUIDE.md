# श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना
## Supabase बॅकएंड इंटिग्रेशन व डिप्लॉयमेंट मार्गदर्शक (Supabase Integration & Deployment Guide)

---

### १. प्रकल्प विहंगावलोकन (Architecture Overview)

**श्री छत्रपती शिवाजी ब्रिगेड समाजसेवी संघटना (नागपूर)** या अधिकृत संकेतस्थळाचे संपूर्ण बॅकएंड **Supabase PostgreSQL, Supabase Auth, Supabase Storage आणि Supabase Realtime** सह यशस्वीरीत्या जोडण्यात आले आहे.

या इंटिग्रेशनमुळे:
- **कोणत्याही डिव्हाइसवरून रिअल-टाइम सिंक:** ॲडमिनने लॅपटॉप किंवा मोबाईलवरून उपक्रम, सूचना किंवा फोटो जोडल्यास, ते एका सेकंदात सर्व वापरकर्त्यांच्या मोबाईलवर व संगणकावर आपोआप अपडेट होतात (पेज रीलोड न करता).
- **कमाल सुरक्षा (Zero-Trust Security):** प्रत्येक टेबलवर **Row Level Security (RLS)** सक्रिय आहे. केवळ डेटाबेस-प्रमाणित प्रशासक (Admins) बदल करू शकतात.
- **हाय-स्पीड इमेज स्टोरेज:** फोटो व कव्हर इमेजेस आता बेस६४ मध्ये साठवण्याऐवजी Supabase Storage `event-photos` बकेटमध्ये थेट अपलोड होतात.
- **अखंडित स्थानिक फॉलबॅक (Offline Resilience):** इंटरनेट किंवा क्लाउड कनेक्शन तात्पुरते खंडित झाल्यास संकेतस्थळ स्थानिक कॅशेमधून मराठी माहिती अखंडपणे दाखवत राहते.

---

### २. कॉन्फिगरेशन व क्रेडेंशियल्स (Supabase Configuration)

प्रकल्पात खालील पर्यावरण व्हेरिएबल्स (Environment Variables) वापरण्यात आले आहेत:

```env
# Production Supabase Configuration
VITE_SUPABASE_URL=https://aoddqjnzmpifxjxgiugm.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_ZPg7kzzY06FkpQ1GzTfUaA_CmMm9mfD
```

> **महत्त्वाची सूचना:**
> - मूळ Supabase URL `https://aoddqjnzmpifxjxgiugm.supabase.co/rest/v1/` मधील `/rest/v1/` हा भाग क्लायंटने स्वयंचलितपणे सॅनिटाईज करून `https://aoddqjnzmpifxjxgiugm.supabase.co` असा रूट एंडपॉईंट सेट केला आहे, ज्यामुळे `PGRST125` एरर टाळली जाते.
> - `.env` फाईल `.gitignore` मध्ये सुरक्षित ठेवली आहे जेणेकरून कोणतीही क्रेडेंशियल्स GitHub वर लीक होणार नाहीत.

---

### ३. डेटाबेस स्कीमा व मायग्रेशन (Database SQL Setup)

सर्व आवश्यक टेबल्स, फॉरेन कीज, आरएलएस पॉलिसी, स्टोरेज बकेट आणि रिअल-टाइम सबस्क्रिप्शनचा संपूर्ण मायग्रेशन कोड खालील फाईलमध्ये उपलब्ध आहे:
📂 **[`supabase/schema.sql`](file:///d:/PIYUSH/S%20B/supabase/schema.sql)**

#### Supabase डॅशबोर्डमध्ये मायग्रेशन चालवण्याची कृती:
1. [Supabase Dashboard](https://supabase.com/dashboard/project/aoddqjnzmpifxjxgiugm) मध्ये लॉगिन करा.
2. डाव्या बाजूच्या मेनूमधील **SQL Editor** वर क्लिक करा.
3. **New Query** निवडा.
4. [`supabase/schema.sql`](file:///d:/PIYUSH/S%20B/supabase/schema.sql) मधील संपूर्ण कोड कॉपी करून तेथे पेस्ट करा.
5. **Run** (हिरवे बटण) दाबा.

#### तयार होणारे टेबल्स (Tables Created):
1. **`website_settings`**: संस्था नाव, ब्रीदवाक्य, संपर्क क्रमांक, ईमेल, कार्यालय पत्ता, सोशल मीडिया लिंक्स आणि होमपेज मजकूर.
2. **`events`**: उपक्रमाचे नाव (`title`), वर्ग (`category`), तारीख (`date_text`), स्थळ (`location`), कव्हर फोटो (`image_url`), परंपरा (`tradition_years`), स्थिती (`status` / `published`).
3. **`photo_albums`**: अल्बम शीर्षक (`title`), संबंधित उत्सव (`event_name`), वर्ष (`year`), वर्ग (`category`), कव्हर फोटो (`cover_image_url`), वर्णन (`description`).
4. **`gallery_images`**: अल्बम आयडी (`album_id`), फोटो URL (`image_url`), शीर्षक (`title`), कॅपशन (`caption`), वर्ष (`year`), वर्ग (`category`).
5. **`announcements`**: ताज्या बातम्या व महत्त्वाच्या सूचना, बॅज, दिनांक, सक्रिय स्थिती (`is_active`).
6. **`committee_members`**: कार्यकारणी सदस्यांची नावे, पदनाम, विभाग, संपर्क, फोटो व क्रमवारी.
7. **`volunteer_applications`**: नागरिकांचे स्वयंसेवक नोंदणी अर्ज (नाव, फोन, पत्ता, रक्तगट, शिक्षण, संदेश, स्थिती).
8. **`contact_messages`**: नागरिकांकडून प्राप्त सामान्य चौकशी संदेश.
9. **`admin_users`**: अधिकृत ॲडमिन यादी व त्यांची भूमिका (`super_admin` / `admin`).

---

### ४. ॲडमिन प्रमाणीकरण व पहिला ॲडमिन तयार करणे (Admin Authentication Setup)

केवळ फ्रंटएंडवर पासवर्ड तपासण्याऐवजी, सुरक्षिततेसाठी **Supabase Auth + Database Table Authorization (`admin_users`)** चा वापर करण्यात आला आहे.

#### पहिला प्रशासक (First Super Admin) तयार करण्याचे चरण:

**पर्याय १: Supabase Dashboard मधून तयार करणे (शिफारस)**
1. Supabase Dashboard मध्ये जा -> **Authentication** -> **Users** -> **Add user** वर क्लिक करा.
2. **Create user** निवडा:
   - **Email:** `admin@shivajibrigade.org` (किंवा आपला अधिकृत ईमेल)
   - **Password:** मजबूत पासवर्ड प्रविष्ट करा (उदा. किमान १२ अक्षरी)
   - **Auto Confirm User:** Check (सक्रिय) ठेवा.
3. युझर तयार झाल्यानंतर त्याचा `User UID` कॉपी करा.
4. **SQL Editor** मध्ये जाऊन खालील कमांड चालवा:
   ```sql
   INSERT INTO public.admin_users (id, email, full_name, role)
   VALUES (
     'आपला-कॉपी-केलेला-User-UID',
     'admin@shivajibrigade.org',
     'मुख्य प्रशासक (Super Admin)',
     'super_admin'
   )
   ON CONFLICT (id) DO UPDATE SET role = 'super_admin';
   ```
*(टीप: `admin@shivajibrigade.org` या ईमेलसाठी `schema.sql` मध्ये स्वयंचलित ट्रिगर आधीच समाविष्ट आहे, त्यामुळे हा ईमेल वापरल्यास तो आपोआप `super_admin` बनेल!)*

#### सुरक्षा हमी:
- कोणताही अनोळखी व्यक्ती सार्वजनिकरीत्या साइन अप करू पाहत असला, तरी त्याचे नाव `admin_users` टेबलमध्ये नसल्यामुळे तो ॲडमिन डॅशबोर्डमध्ये प्रवेश करू शकत नाही (`is_admin()` आरएलएस पॉलिसीमुळे सर्व राइट ऑपरेशन्स नाकारली जातात).

---

### ५. स्टोरेज बकेट व फोटो अपलोड (Storage Configuration)

- **बकेटचे नाव:** `event-photos`
- **पब्लिक ॲक्सेस:** चालू (सार्वजनिक युझर्स संकेतस्थळावर फोटो पाहू शकतात)
- **आरएलएस धोरण:**
  - `Public Access`: कोणालाही फोटो पाहण्याची परवानगी (`SELECT` allowed for `bucket_id = 'event-photos'`).
  - `Admin Manage`: फक्त अधिकृत प्रशासकांनाच नवीन फोटो अपलोड, अपडेट किंवा डिलीट करण्याची परवानगी.
- **सब-फोल्डर्स:**
  - `gallery/` : गॅलरी फोटो
  - `albums/` : अल्बमचे मुख्य कव्हर फोटो
  - `events/` : उपक्रम व उत्सव कव्हर फोटो
  - `committee/` : कार्यकारणी सदस्यांचे फोटो

#### स्टोरेज चाचणी व मर्यादा:
- स्वीकारले जाणारे फॉरमॅट्स: **JPG, PNG, WEBP, GIF**
- कमाल फाईल मर्यादा: **१० MB** प्रति फोटो
- अपलोड करताना फ्रंटएंडवर **प्रोग्रेस बार** आणि **लाइव्ह प्रिव्ह्यू** उपलब्ध आहे.

---

### ६. रिअल-टाइम सिंक्रोनायझेशन (Realtime Sync Verification)

प्रकल्पात `subscribeToRealtimeChanges` फंक्शन समाविष्ट केले आहे:
```typescript
import { subscribeToRealtimeChanges } from './services/supabase';

// App.tsx मध्ये एकाच वेळी सर्व टेबल्ससाठी रिअल-टाइम लिसनर सक्रिय आहे
const unsubscribe = subscribeToRealtimeChanges(() => {
  fetchAllData(); // रिअल-टाइम बदल होताच सर्व डेटा ऑटो-रिफ्रेश होतो
});
```
- **चाचणी पद्धत:** संगणकावर ॲडमिन डॅशबोर्ड उघडा आणि मोबाईलवर संकेतस्थळाचे होमपेज किंवा गॅलरी उघडा. संगणकावरून नवीन फोटो किंवा सूचना जोडल्यास, मोबाईलवर कोणतेही बटण न दाबता १ सेकंदात ती माहिती लाइव्ह दिसू लागते!

---

### ७. होस्टिंग व डिप्लॉयमेंट (Vercel / Netlify Deployment)

आपला प्रकल्प Vite + React वापरत असल्याने Vercel किंवा तत्सम प्लॅटफॉर्मवर डिप्लॉय करताना:

1. **Vercel Dashboard** -> **Project Settings** -> **Environment Variables** मध्ये जा.
2. खालील दोन व्हेरिएबल्स जोडा:
   | Key | Value |
   |-----|-------|
   | `VITE_SUPABASE_URL` | `https://aoddqjnzmpifxjxgiugm.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | `sb_publishable_ZPg7kzzY06FkpQ1GzTfUaA_CmMm9mfD` |
3. **Build & Development Settings:**
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. **Deploy** वर क्लिक करा.

---

### ८. पूर्ण झालेली कामे व चाचणी अहवाल (Completed Checklist)

- [x] **डेटाबेस मॉडेल्स व मायग्रेशन्स:** सर्व ९ टेबल्स, आरएलएस पॉलिसी, ट्रिगर्स आणि मराठी सीड डेटा तयार.
- [x] **प्रशासक प्रमाणीकरण (Supabase Auth):** ॲडमिन लॉगिन/लॉगआउट, डेटाबेस-व्हेरिफाइड ॲडमिन रोल चेकिंग.
- [x] **फोटो अल्बम्स व गॅलरी:** अल्बम व्यवस्थापन (तयार करणे, संपादन, डिलीट), सर्व फोटो vs अल्बम व्ह्यू, कॅपशन सपोर्ट.
- [x] **इव्हेंट कव्हर अपलोड:** उपक्रम कव्हर फोटो थेट Supabase Storage वर अपलोड व प्रोग्रेस बार.
- [x] **रीअल-टाइम सबस्क्रिप्शन:** मल्टि-डिव्हाइस रिअल-टाइम डेटा सिंक.
- [x] **अखंडित डिझाईन व ब्रँडिंग:** १७ वर्षांचा गरबा, दहीहंडी, नितीन गडकरी जी यांची भेट व इतर सर्व अस्सल मराठी माहिती सुरक्षित.
- [x] **बिल्ड पडताळणी:** TypeScript आणि Vite प्रॉडक्शन बिल्ड यशस्वीरीत्या उत्तीर्ण.
