# Alex Auto Glass — London vehicle glass website

A distinct, responsive, English (UK) website for mobile automotive glass services. HTML/CSS/JavaScript with a tiny dependency-free Node.js static site generator and optional email API. No React runtime, bundler, paid stock asset, tracking script or external font request.

## برای شروع سریع

1. فایل ZIP را استخراج کنید. فایل `Alex_Auto_Glass_Preview.html` فقط برای پیش‌نمایش آفلاین صفحهٔ اصلی است؛ لینک‌های خدمات و آموزش‌ها در آن پنجرهٔ محلی باز می‌کنند. نسخهٔ واقعی ۱۲ صفحهٔ مستقل دارد.
2. Node.js نسخه 22 یا 24 نصب کنید. در پوشهٔ پروژه اجرا کنید:

```bash
npm run dev
```

سپس در مرورگر به http://localhost:3000 بروید. هیچ پکیجی نصب نمی‌شود. فرانت‌اند خالص HTML/CSS/JS است؛ Node فقط برای تولید صفحات و سرور توسعه/بک‌اند استفاده می‌شود.

## تغییر اطلاعات کسب‌وکار

همهٔ تنظیمات اصلی در `config.json` هستند:

| کلید | کاربرد |
| --- | --- |
| brand | نام برند Alex Auto Glass مطابق نام اعلام‌شده است؛ نشان تایپوگرافیک بر اساس رنگ‌های پوستر طراحی شده است. |
| siteUrl | آدرس نهایی HTTPS در دامنهٔ خودتان (بدون اسلش انتهایی). |
| phone | شماره واقعی با فرمت بین‌المللی مانند +44...؛ لینک تماس خودکار ساخته می‌شود. |
| email | ایمیل عمومی واقعی. |
| quoteEndpoint | خالی: فقط پیش‌نمایش/پیش‌نویس ایمیل؛ برای Vercel یا سرور Node: /api/quote؛ برای هاست جداگانه: URL کامل HTTPS API. |
| serviceArea | منطقهٔ خدمات (پیش‌فرض Greater London). |
| companyName | نام قانونی شرکت. |
| privacyContact | راه تماس برای امور حریم خصوصی. |
| privacyNotice | آرایه‌ای از پاراگراف‌های واقعی اطلاعیه حریم خصوصی؛ قبل از فعال‌سازی فرم کامل شود. |

برای مثال (با اطلاعات واقعی جایگزین کنید، نه دامنه یا شماره نمونه):

```json
{
  "brand": "Your Business Name",
  "siteUrl": "https://your-real-domain.co.uk",
  "phone": "+44...",
  "email": "quotes@your-real-domain.co.uk",
  "quoteEndpoint": "/api/quote",
  "serviceArea": "Greater London",
  "companyName": "Your actual legal business name",
  "privacyContact": "Your actual privacy contact",
  "privacyNotice": [
    "Complete your real lawful basis, processors, retention and rights notice here."
  ]
}
```

Do not publish example values. Review each service, coverage and guide with the technicians before publication, including whether repair, sunroof or specialist glazing and calibration can actually be offered. No invented reviews, hours, prices, attendance times, certifications or guarantees are included. The image is a generated illustrative car, not a photograph of your company or an endorsement by any manufacturer.

## ساخت نسخه انتشار

```bash
npm test
npm run build:production
```

The build produces `dist/`. The production build requires a valid HTTPS `siteUrl`, and requires completed business/privacy fields before enabling live enquiries. It builds 12 crawlable HTML pages, unique titles/descriptions, canonical URLs, share metadata, schema.org JSON-LD, a sitemap, robots.txt and a 404 page. Normal `npm run build` intentionally emits noindex/robots disallow to prevent test indexing. Do not deploy the preview build as production. The offline preview file is not the deployment output.

## Git repository

In the extracted root, create a private GitHub repository or other Git repository and push the source:

```bash
git init
git add .
git commit -m "Initial Alex Auto Glass website"
git branch -M main
git remote add origin https://github.com/YOUR_ACCOUNT/YOUR_REPOSITORY.git
git push -u origin main
```

Keep your real .env and provider credentials out of Git. The repository is for source control; GitHub Pages cannot execute Node.js and has commercial-use limitations (see https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). The included manually triggered Pages workflow is only for eligible non-commercial static previews; don't use it as the live business host. For a live commercial site use an eligible commercial hosting plan.

## گزینه پیشنهادی برای انتشار و ارسال ایمیل: Vercel + Resend

No dedicated server is required, but a serverless function and a real email delivery account are. This project includes the function `api/quote.js` and `vercel.json`. Vercel Hobby is restricted to personal/non-commercial use. Use an eligible commercial plan, or deploy the provided Node server on a commercial-capable Node host.

1. In Resend, add and verify the sending domain (DNS records supplied by Resend). Create a sending-only API key.
2. In Vercel, import the Git repository; select Other framework (if asked), build command `npm run build:production`, output directory `dist`. Set the root to this project. The configuration is included.
3. In the Vercel project Environment Variables, define:
   - `RESEND_API_KEY`: secret sending key.
   - `QUOTE_FROM`: sender address on the verified domain, e.g. Your Brand <quotes@your-domain.co.uk>.
   - `QUOTE_TO`: real receiving email inbox.
   - `ALLOWED_ORIGINS`: exact public website origins, comma-separated, e.g. https://your-domain.co.uk,https://www.your-domain.co.uk. No path, no trailing slash.
4. Set `quoteEndpoint` to `/api/quote` in config.json, then commit and deploy. Use your actual domain and completed privacy notice.
5. Connect the real domain and enable HTTPS. Test a real form submission and check the receiving inbox and Resend log; only after this should you accept customer enquiries.

Resend's API acceptance indicates delivery processing, not guaranteed inbox delivery. Provider fees, quotas, sender verification and commercial hosting terms may apply. Keep the key server-side. Do not add a key to JavaScript or config.json.

Official references:
- https://vercel.com/docs/functions/runtimes/node-js
- https://vercel.com/legal/terms
- https://resend.com/docs/api-reference/emails/send-email
- https://resend.com/docs/dashboard/api-keys/permissions

## گزینه جایگزین: هاست Node

Run the static build once and run the provided server in your hosting environment:

```bash
npm run build:production
npm start
```

Configure environment variables as above and let the host supply PORT. For local secret testing, copy .env.example to .env, edit it and start with `node --env-file=.env server/index.mjs` after building; add localhost origin if necessary. Set `quoteEndpoint` to /api/quote. For a static-only commercial host, upload the contents of dist/ and use a separate HTTPS hosted API via quoteEndpoint; configure CORS with the exact frontend origin.

With an empty endpoint no silent submission is attempted: a draft email link appears if a real email is configured, and the customer must manually send it. Otherwise a clear message indicates the site has not been configured. This is intentionally not an automatic email service.

## Architecture / file layout

- `src/build.mjs` — static page generator, metadata, structured data, reusable HTML templates.
- `src/content.mjs` — service pages, guides and exact quote option lists.
- `public/assets/style.css` — design tokens, responsive layout, accessibility, mobile sticky CTA.
- `public/assets/main.js` — navigation, scroll-driven canvas scene, two-step form, validation, email API integration.
- `public/assets/hero.webp` — optimised generated image; all artwork/fonts bundled locally.
- `server/quote.mjs` — input validation, strict enums, body and rate limits, email API call, CORS.
- `server/index.mjs` — local/standalone Node HTTP server.
- `api/quote.js` — Vercel entry point using the shared implementation.
- `tests/quote.test.mjs` — automated validation, mock provider and error tests.
- `dist/` — prebuilt non-indexable preview snapshot. Regenerate for deployment.
- `src/preview.mjs` — optional standalone offline homepage preview generator.

## Production checklist

- [ ] Confirm brand mark, domain and contacts. Check contact links on mobile and desktop.
- [ ] Validate that service descriptions, areas and operating details reflect the actual business.
- [ ] Complete the privacy notice with company/controller details, lawful basis, data processors including email and hosting, retention, privacy rights, ICO complaint contact and any relevant transfers. See ICO guidance: https://ico.org.uk/for-organisations/advice-for-small-organisations/privacy-notices-and-cookies/how-to-write-a-privacy-notice-and-what-goes-in-it/
- [ ] Confirm only necessary personal data is collected. Do not add tracking/cookies without reviewing applicable obligations.
- [ ] Enable production build and test canonical tags, robots and sitemap against real domain.
- [ ] Register domain with Google Search Console; submit /sitemap.xml and use URL Inspection.
- [ ] Verify Google Business Profile as a service-area business if eligible; add genuine business details and hours only.
- [ ] Test Google Rich Results / Schema Markup Validator. AutomotiveBusiness is provided with verified values only; richer local-business results may require additional eligible verified location/contact data.
- [ ] Test pages in Chromium/Safari/Firefox and Android/iOS, slow network, keyboard, reduced motion; run Lighthouse and fix any performance/accessibility issues found.
- [ ] Send a real test quote to the configured email service; confirm inbox delivery and mobile form behaviour.
- [ ] Enable platform-level abuse protection / durable rate limit (or appropriate CAPTCHA if abuse arises). The included in-memory limiter is per instance only, not a distributed production limit; tune trusted proxy or upstream IP handling. Apply retention and security controls on inbox/provider.
- [ ] Do not share API keys; rotate any accidental leaks. Provider success does not equal guaranteed delivery.
- [ ] Make periodic useful local content updates; avoid duplicate thin pages or misleading reviews.

SEO implementation follows Google Search Essentials, SEO Starter Guide and LocalBusiness structured-data guidance. Search engines do not guarantee indexing or ranking; authority, search relevance, accurate business information, links and real customer outcomes matter in addition to technical SEO.

- https://developers.google.com/search/docs/essentials
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://www.gov.uk/guidance/mot-inspection-manual-for-private-passenger-and-light-commercial-vehicles/3-visibility

## Validation performed

7 automated quote tests, JavaScript syntax checks, generated HTML/schema parse, internal link/fragment validation, local HTTP smoke test including unconfigured-API response. Browser QA in Chromium: rendered desktop layout, wide 1862×935 and narrow 390×844, four animation checkpoints, PageUp/PageDown, skip link, and quote form transition with sample values. Responsive layouts were rendered at the specified viewport sizes in the browser; this is not physical-device or cross-browser testing. Live email delivery has not been configured or verified; test real delivery and browser compatibility before launch. The canvas is procedural vector-style website artwork, not a rendered video or 3D simulation. Font licences are included in assets.

## Version 1.1.3

Full-viewport cinematic story, four visual chapters, continuous scroll progress, keyboard PageUp/PageDown within the scene, direct stage controls, skip link, reduced-motion support and responsive layout. A cool blue identity and compact Alex Auto Glass wordmark are inspired by the supplied business poster.
