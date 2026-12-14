# Mortgage Connect Canada — Website & Admin

Production website for **Mortgage Connect Canada** (Sachin Chadha, Licensed Mortgage Agent — Level 1, Ontario).
Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · MongoDB Atlas + Mongoose · Zod · React Hook Form · Lucide icons. Built for Vercel.

---

## 1. Quick start (local)

```bash
npm install
cp .env.example .env.local        # fill in MONGODB_URI and AUTH_SECRET at minimum
npm run seed                      # default services, FAQs, page content, settings (never overwrites edits)
npm run create-admin              # uses ADMIN_EMAIL + ADMIN_INITIAL_PASSWORD from .env.local
npm run dev                       # http://localhost:3000   admin: /admin/login
```

After creating the admin, **delete `ADMIN_INITIAL_PASSWORD`** from `.env.local`. Run `create-admin` again at any time to reset that account's password.

Without `MONGODB_URI` the public site still builds and renders using the built-in default content, but forms and the admin need the database.

| Script | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript |
| `npm test` | Unit tests (calculator math, upload/validation security) |
| `npm run test:e2e` | 93-check end-to-end suite (see §8) |
| `npm run seed` · `npm run create-admin` | Database setup |
| `npm run fetch-images` | Re-downloads the Unsplash stock photos into `public/images` |

## 2. Environment variables

| Variable | Required | Notes |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `AUTH_SECRET` | Yes | 32+ random chars (`openssl rand -base64 48`). Signs CSRF tokens. |
| `NEXT_PUBLIC_SITE_URL` | Yes | `https://mortgageconnectcanada.ca` (canonical URLs, sitemap) |
| `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | Setup only | Read only by `npm run create-admin`. Not needed on Vercel. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional | Email alerts. If blank, leads are still saved and marked "skipped". |
| `NOTIFICATION_EMAIL` | Optional | Where lead alerts go (default mortgageconnectcanada@gmail.com) |
| `MAX_IMAGE_SIZE_MB` | Optional | Max original image size accepted by the uploader (default 8) |

For Gmail SMTP use `smtp.gmail.com`, port `465`, `SMTP_SECURE=true`, and a Google **App Password** (not the account password).

## 3. What's included

**Public pages:** `/` · `/about` · `/services` · `/testimonials` · `/contact`. Plus `sitemap.xml`, `robots.txt`, a favicon, and 404/error pages.

- Hero with separate desktop/mobile images, benefits strip, 6 service cards, an about preview with licensing, Why Choose Us, a 4-step process, a mortgage calculator, testimonials (hidden until real ones are published), an FAQ and a final CTA.
- Quote and consultation forms open in accessible modals (native `<dialog>`). Buttons on the Services page preselect the matching service. Deep links also work: `/?quote=Refinancing` or `/?consultation=`.
- Sticky header with a services dropdown, a mobile drawer, and a fixed mobile Call / Quote bar (the page is padded so the bar never covers content).
- Gallery with lightbox (keyboard arrows, Esc, focus return) on the About page. Featured images can optionally show on Home.
- Structured data: FinancialService, Person, WebSite, Service, BreadcrumbList and FAQPage. No review or rating schema and no address or hours, because none are confirmed.

**Admin (`/admin`):** Dashboard (live counts and recent activity) · Page Content (text, images, section visibility, SEO per page) · Mortgage Services · Quote Requests · Contact Inquiries · Consultations · Testimonials · Gallery · FAQs · Media Library · Website Settings · Account Settings · Logout.

- **Leads:** search, filter by status and service, detail view, status changes, private notes, archive, delete with confirmation, CSV export (selected or all), and retry for failed email alerts.
- **Consultations:** confirm or reschedule with a Toronto-time date/time (optional confirmation email), mark completed, cancel.
- **Content resources:** create, edit, delete, publish/unpublish, feature, and reorder with up/down arrows.

### Mortgage calculator
Canadian fixed-rate convention: the nominal rate compounds semi-annually and is converted to a periodic rate `(1 + j/2)^(2/n) − 1` for monthly, semi-monthly, biweekly or weekly payments (true 26/52 payments per year, not "accelerated"). The page discloses what is not included (default insurance, taxes, fees) and states that the default rate is an example only. It also flags down payments below the federal minimum. The math is unit-tested.

## 4. Security
- **Sessions:** 32-byte random token in an HttpOnly, `SameSite=Strict`, `Secure` (production) cookie. Only the SHA-256 hash is stored, with a 7-day TTL index. Logout deletes the session, and changing the password signs out all other sessions.
- **Passwords:** bcrypt (cost 12). No hard-coded credentials and no public sign-up or seed endpoints.
- **CSRF:** a double-submit token bound to the session by HMAC (`x-csrf-token` header), plus an Origin check on every state-changing request.
- **Authorization:** checked on the server in every admin API handler and in the protected admin layout. Middleware is only a convenience redirect.
- **Rate limiting:** stored in MongoDB, so it holds across serverless instances. Login: 5 per email and 10 per IP every 15 minutes. Forms: 5 per IP every 10 minutes.
- **Spam:** a hidden honeypot field, a minimum fill time, and duplicate-submission detection (same person and content within 10 minutes).
- **Input:** Zod validation on client and server. Queries only receive validated strings, booleans and ObjectIds, search text is regex-escaped, HTML in emails is escaped, and the CSV export guards against formula injection.
- **Public APIs** never return password hashes, tokens, notes or image binaries. Admin pages are `no-store` and `noindex`.
- **Sensitive data:** the forms do not collect SINs, banking details or documents, and the forms say so.

## 5. Image uploads (database-backed, Vercel-safe)
- `POST /api/upload` (admin only, CSRF): checks the folder against a whitelist (`products`, `gallery`, `pages`, `misc`), detects the real file type from its magic bytes (JPEG/PNG/WebP/AVIF only, so SVG and executables are rejected), names files with UUIDs, and stores them in the `StoredUpload` collection.
- `GET /api/uploads/[folder]/[filename]`: validates the path, then serves the image with the correct Content-Type, Content-Length, ETag/304, `nosniff`, and a one-year immutable cache.
- **Vercel body limit:** Vercel rejects request bodies over ~4.5 MB. The browser therefore resizes images (max 2400 px) and re-encodes them to WebP before upload, and the server enforces a **4 MB per-request ceiling**. Originals up to `MAX_IMAGE_SIZE_MB` (8 MB) are accepted by the uploader because they are compressed first. An original that cannot be compressed below 4 MB is rejected with a clear message. There is no chunked upload.
- **Replace/remove:** the new file is uploaded, then the content is saved, and only after a successful save is the old file deleted, and only if nothing else references it. Unsaved uploads are cleaned up when the editor is closed. The media library blocks deleting images that are in use.

## 6. Caching
Public pages are static with ISR (1-hour safety net). Database reads use `unstable_cache` with tags (`pages`, `services`, `testimonials`, `gallery`, `faqs`, `website-settings`). Every admin change calls `revalidateTag` plus `revalidatePath` for the 5 public routes, so edits appear on the next request (verified in the e2e suite). Only the hero image is loaded with priority; everything else is lazy-loaded through `next/image` (AVIF/WebP). Scroll animations are pure CSS, which means no animation library is shipped and content is visible without JavaScript.

## 7. Deploying to Vercel + GoDaddy domain
1. Push this repo to GitHub, then in Vercel choose **Add New → Project**, import it, and keep the Next.js preset.
2. In **Settings → Environment Variables** (Production), add the variables from §2.
3. In MongoDB Atlas, go to **Network Access** and allow `0.0.0.0/0` (Vercel uses dynamic IPs). Use a dedicated database user with read/write access to this database only.
4. Deploy. Then run `npm run seed` and `npm run create-admin` once **from your own computer**, with `.env.local` pointing at the production `MONGODB_URI`.
5. **Domain:** in Vercel go to **Settings → Domains**, add `mortgageconnectcanada.ca` and `www.mortgageconnectcanada.ca`, and set one to redirect to the other.
6. In **GoDaddy → My Products → Domain → DNS**:
   - `A` record, Name `@`, Value `76.76.21.21` (or the exact value Vercel shows). Delete any existing `@` A records or GoDaddy "Parked"/forwarding records.
   - `CNAME` record, Name `www`, Value `cname.vercel-dns.com` (or the value Vercel shows).
   - Leave the MX records alone if email is hosted on this domain.
7. Wait for Vercel to show "Valid Configuration". HTTPS certificates are issued automatically. DNS changes can take up to 48 hours.
8. After launch, submit `https://mortgageconnectcanada.ca/sitemap.xml` in Google Search Console.

**Do not run the e2e suite against the production database.** It creates and deletes records.

## 8. Testing
- `npm test`: 14 unit tests.
- `npm run test:e2e`: needs a running server **and a test database** (for example `mongodb-memory-server`, which is installed as a dev dependency) with seed data and an admin:
  ```bash
  BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run test:e2e
  ```
  It covers all 5 pages at desktop and mobile widths (200 status, no horizontal overflow, one h1, no console errors), the modals and validation, service preselection, calculator, FAQ, mobile menu, every form API (dedupe, cross-origin, injection), login/logout, CSRF, CRUD, moderation, cache revalidation, uploads (type, size, traversal, shared-reference protection), CSV export, robots, sitemap and structured data. It saves screenshots to `test-results/shots`.
- On Windows, run vitest from a path with an uppercase drive letter (`D:\...`). A lowercase `d:` makes vitest load twice and fail before running any tests.

## 9. Before going live (client / brokerage)
- [ ] Brokerage and agent review and approve all website copy, the licensing disclosures, the **privacy policy** and the **disclaimer**. The included texts are templates and have **not** been professionally reviewed.
- [ ] Upload the official logo (Website Settings) and Sachin's real headshot (Page Content → About). Until then, a text logo and an "SC" monogram are shown. No stock photo is presented as the agent.
- [ ] Add social media URLs if you want them shown (they stay hidden while empty).
- [ ] Configure SMTP and send a test inquiry.
- [ ] Add genuine testimonials only (the section stays hidden until at least one is published).
- [ ] Run Lighthouse on the deployed site (targets: Performance 90+, Accessibility/Best Practices/SEO 95+).

Stock photos are from Unsplash (Unsplash License) and are illustrative only.
