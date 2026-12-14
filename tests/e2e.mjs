// End-to-end smoke test against a running server with a TEST database.
// Usage: BASE_URL=http://localhost:3100 ADMIN_EMAIL=... ADMIN_PASSWORD=... SHOTS_DIR=./shots node tests/e2e.mjs
// Never point this at the live client database: it creates and deletes records.
import { chromium } from "playwright";
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const SHOTS = process.env.SHOTS_DIR || "./test-results/shots";
const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  — " + detail : ""}`); };
const jsonPost = (url, body, headers = {}) => fetch(BASE + url, { method: "POST", headers: { "Content-Type": "application/json", Origin: BASE, ...headers }, body: JSON.stringify(body) });

await mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch();
const errors = [];

// ---------- Public pages: status, console errors, overflow, screenshots ----------
for (const [path, name] of [["/", "home"], ["/about", "about"], ["/services", "services"], ["/testimonials", "testimonials"], ["/contact", "contact"]]) {
  for (const vp of [{ w: 1440, h: 900, tag: "desktop" }, { w: 375, h: 812, tag: "mobile" }]) {
    const page = await browser.newPage({ viewport: { width: vp.w, height: vp.h }, reducedMotion: "reduce" });
    page.on("console", (m) => m.type() === "error" && errors.push(`${path} [${vp.tag}] ${m.text()}`));
    page.on("pageerror", (e) => errors.push(`${path} [${vp.tag}] ${e.message}`));
    const res = await page.goto(BASE + path, { waitUntil: "networkidle" });
    check(`${path} ${vp.tag} responds 200`, res?.status() === 200, String(res?.status()));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(`${path} ${vp.tag} no horizontal overflow`, overflow <= 0, `${overflow}px`);
    const h1 = await page.locator("h1").count();
    check(`${path} ${vp.tag} exactly one h1`, h1 === 1, String(h1));
    if (vp.tag === "desktop") {
      // Scroll through to trigger reveal animations, then capture.
      await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
      await page.waitForTimeout(900);
    }
    await page.screenshot({ path: `${SHOTS}/${name}-${vp.tag}${vp.tag === "desktop" ? "-fold" : ""}.png`, fullPage: vp.tag !== "desktop" });
    if (vp.tag === "desktop") {
      const full = `${SHOTS}/${name}-desktop-full.png`;
      await page.screenshot({ path: full, fullPage: true });
      // Downscale so it is viewable.
      await sharp(full).resize({ width: 720 }).toFile(`${SHOTS}/${name}-desktop-small.png`);
    }
    await page.close();
  }
}

// ---------- Interactions ----------
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Get a Free Quote" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.waitFor();
  check("Quote modal opens", await dlg.isVisible());
  await dlg.getByRole("button", { name: "Request My Quote" }).click();
  check("Quote form shows validation errors", (await dlg.locator(".field-error").count()) >= 3);
  await page.screenshot({ path: `${SHOTS}/quote-modal.png` });
  await page.keyboard.press("Escape");
  // Services page preselects service
  await page.goto(BASE + "/services", { waitUntil: "networkidle" });
  await page.locator("#refinancing").getByRole("button", { name: "Request a Quote" }).click();
  const sel = await page.getByRole("dialog").locator("select").first().inputValue();
  check("Service preselected from Services page", sel === "Refinancing", sel);
  await page.keyboard.press("Escape");
  // Calculator
  await page.goto(BASE + "/#calculator", { waitUntil: "networkidle" });
  await page.locator("#calculator").scrollIntoViewIfNeeded();
  await page.waitForSelector("#calculator form input");
  const before = await page.locator("#calculator [aria-live] p.font-serif").innerText();
  await page.locator("#calculator").getByLabel("Weekly", { exact: true }).check({ force: true });
  const after = await page.locator("#calculator [aria-live] p.font-serif").innerText();
  check("Calculator updates on frequency change", before !== after, `${before} → ${after}`);
  await page.locator("#calculator").screenshot({ path: `${SHOTS}/calculator.png` });
  // FAQ
  const first = page.locator("details.faq").first();
  await first.locator("summary").click();
  check("FAQ accordion opens", await first.evaluate((d) => d.open));
  // Mobile menu
  const m = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await m.goto(BASE + "/", { waitUntil: "networkidle" });
  await m.getByRole("button", { name: "Open menu" }).click();
  await m.waitForTimeout(400);
  await m.screenshot({ path: `${SHOTS}/mobile-menu.png` });
  await m.locator("#mobile-nav").getByRole("link", { name: "About Us" }).click();
  await m.waitForURL("**/about");
  check("Mobile menu navigates and closes", (await m.locator("#mobile-nav").getAttribute("aria-hidden")) === "true");
  await page.close(); await m.close();
}

// ---------- Public APIs ----------
const lead = { fullName: "Test Person", email: "e2e@example.com", phone: "647-555-0199", mortgageService: "Refinancing", consent: true, message: "E2E test", startedAt: Date.now() - 10_000 };
let r = await jsonPost("/api/inquiries", { ...lead, type: "quote" });
check("Quote submission saved (201)", r.status === 201, String(r.status));
r = await jsonPost("/api/inquiries", { ...lead, type: "quote" });
check("Duplicate submission deduplicated", (await r.json()).duplicate === true);
r = await jsonPost("/api/inquiries", { ...lead, type: "contact", email: "not-an-email" });
check("Invalid email rejected (422)", r.status === 422);
r = await jsonPost("/api/inquiries", { ...lead, type: "contact" }, { Origin: "https://evil.example" });
check("Cross-origin submission rejected (403)", r.status === 403);
r = await jsonPost("/api/inquiries", { ...lead, type: "contact", email: { $gt: "" } });
check("NoSQL operator payload rejected", r.status === 422);
r = await jsonPost("/api/inquiries", { ...lead, type: "contact", email: "c@example.com", preferredContactMethod: "Phone" });
check("Contact inquiry saved", r.status === 201);
const tomorrow = new Date(Date.now() + 86400_000 * 2).toISOString().slice(0, 10);
r = await jsonPost("/api/consultations", { ...lead, preferredDate: tomorrow, preferredTime: "Morning (9am–12pm)" });
check("Consultation request saved", r.status === 201, String(r.status));
r = await jsonPost("/api/consultations", { ...lead, email: "past@example.com", preferredDate: "2020-01-01", preferredTime: "Morning (9am–12pm)" });
check("Past consultation date rejected", r.status === 422);
r = await jsonPost("/api/testimonials", { clientName: "E2E Client", rating: 5, review: "This is a genuine-length review for testing.", consent: true, startedAt: Date.now() - 10_000 });
check("Testimonial submission accepted as pending", r.status === 201);

// ---------- Admin auth ----------
r = await fetch(BASE + "/api/admin/inquiries");
check("Admin API rejects anonymous (401)", r.status === 401);
r = await fetch(BASE + "/admin", { redirect: "manual" });
check("Admin page redirects anonymous to login", [302, 307, 308].includes(r.status) && (r.headers.get("location") || "").includes("/admin/login"));
r = await jsonPost("/api/auth/login", { email: process.env.ADMIN_EMAIL, password: "wrong-password" });
check("Wrong password rejected", r.status === 401);
r = await jsonPost("/api/auth/login", { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
check("Valid login succeeds", r.status === 200);
const setCookies = r.headers.getSetCookie();
const cookie = setCookies.map((c) => c.split(";")[0]).join("; ");
const csrf = decodeURIComponent((setCookies.find((c) => c.startsWith("mcc_csrf=")) || "").split(";")[0].split("=")[1] || "");
check("Session cookie is HttpOnly + SameSite=Strict", /mcc_admin=.*HttpOnly/i.test(setCookies.join("\n")) && /SameSite=Strict/i.test(setCookies.join("\n")));
const A = (url, init = {}) => fetch(BASE + url, { ...init, headers: { Cookie: cookie, Origin: BASE, "x-csrf-token": csrf, ...(init.body && typeof init.body === "string" ? { "Content-Type": "application/json" } : {}), ...(init.headers || {}) } });

r = await A("/api/admin/inquiries?inquiryType=quote");
let d = await r.json();
check("Admin lists quote requests", r.status === 200 && d.items.length === 1, `${d.total} item(s)`);
check("List never exposes dedupe hashes", d.items.every((i) => !("dedupeKey" in i)));
const qid = d.items[0]?._id;
r = await fetch(BASE + `/api/admin/inquiries/${qid}`, { method: "PATCH", headers: { Cookie: cookie, Origin: BASE, "Content-Type": "application/json" }, body: JSON.stringify({ status: "Contacted" }) });
check("State change without CSRF token rejected (403)", r.status === 403);
r = await A(`/api/admin/inquiries/${qid}`, { method: "PATCH", body: JSON.stringify({ status: "Contacted", internalNotes: "Called client" }) });
d = await r.json();
check("Inquiry status + notes updated", d.item?.status === "Contacted" && d.item?.internalNotes === "Called client");
r = await A("/api/admin/inquiries?status=Contacted&q=Test");
check("Search + status filter work", (await r.json()).total === 1);
r = await A(`/api/admin/export?type=inquiries&ids=${qid}`);
const csv = await r.text();
check("CSV export works for admin", r.status === 200 && csv.includes("e2e@example.com"));
r = await fetch(BASE + "/api/admin/export?type=inquiries");
check("CSV export blocked for anonymous", r.status === 401);

r = await A("/api/admin/consultations");
d = await r.json();
const cid = d.items[0]?._id;
r = await A(`/api/admin/consultations/${cid}`, { method: "PATCH", body: JSON.stringify({ status: "Confirmed", confirmedDate: `${tomorrow}T10:30:00-05:00`, sendConfirmationEmail: true }) });
d = await r.json();
check("Consultation confirmed with date", d.item?.status === "Confirmed" && !!d.item?.confirmedDate, `email: ${d.emailStatus}`);

// Testimonial moderation → public visibility + cache revalidation
r = await A("/api/admin/testimonials?source=website");
d = await r.json();
const tid = d.items[0]?._id;
let pub = await (await fetch(BASE + "/testimonials")).text();
check("Pending testimonial NOT public", !pub.includes("E2E Client"));
r = await A(`/api/admin/testimonials/${tid}`, { method: "PATCH", body: JSON.stringify({ isApproved: true, isPublished: true }) });
check("Testimonial approved + published", r.status === 200);
pub = await (await fetch(BASE + "/testimonials")).text();
check("Approved testimonial appears on next request (cache revalidated)", pub.includes("E2E Client"));

// Content edit → revalidation
r = await A("/api/admin/content", { method: "PUT", body: JSON.stringify({ pageKey: "contact", seoTitle: "Contact | Test", seoDescription: "desc", sections: { heading: "Talk To Us Today (E2E)" } }) });
check("Page content saved", r.status === 200);
check("Content change visible on public page", (await (await fetch(BASE + "/contact")).text()).includes("Talk To Us Today (E2E)"));

// Upload system
const png = await sharp({ create: { width: 64, height: 48, channels: 3, background: "#D4AF37" } }).png().toBuffer();
const up = async (buf, name, type, folder = "gallery") => { const fd = new FormData(); fd.append("file", new Blob([buf], { type }), name); fd.append("folder", folder); return fetch(BASE + "/api/upload", { method: "POST", headers: { Cookie: cookie, Origin: BASE, "x-csrf-token": csrf }, body: fd }); };
r = await up(png, "a.png", "image/png");
d = await r.json();
check("Image upload stored in DB", r.status === 201 && /^\/api\/uploads\/gallery\/[a-f0-9-]{36}\.png$/.test(d.url), d.url);
const url1 = d.url;
r = await fetch(BASE + url1);
check("Upload served with type, nosniff, immutable cache", r.status === 200 && r.headers.get("content-type") === "image/png" && r.headers.get("x-content-type-options") === "nosniff" && /immutable/.test(r.headers.get("cache-control") || ""));
r = await up(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'), "x.svg", "image/svg+xml");
check("SVG upload rejected", r.status === 415);
r = await up(Buffer.from("MZ executable".padEnd(64, "\0")), "x.png", "image/png");
check("Executable disguised as PNG rejected", r.status === 415);
r = await up(png, "a.png", "image/png", "../etc");
check("Invalid folder rejected", r.status === 400);
r = await up(Buffer.alloc(4.5 * 1024 * 1024, 1), "big.png", "image/png");
check("Oversized upload rejected (413)", r.status === 413, String(r.status));
r = await fetch(BASE + "/api/uploads/gallery/..%2F..%2Fsecret");
check("Traversal filename returns 404", r.status === 404);
const anonUp = new FormData(); anonUp.append("file", new Blob([png], { type: "image/png" }), "a.png"); anonUp.append("folder", "gallery");
r = await fetch(BASE + "/api/upload", { method: "POST", body: anonUp });
check("Anonymous upload rejected", r.status === 401);

// Gallery item using upload; replace image; old upload released; shared reference protected
r = await A("/api/admin/gallery", { method: "POST", body: JSON.stringify({ imageUrl: url1, altText: "Gold test swatch", caption: "Test" }) });
d = await r.json();
const gid = d.item?._id;
check("Gallery image created", r.status === 201);
r = await A(`/api/upload?url=${encodeURIComponent(url1)}`, { method: "DELETE" });
check("Referenced upload cannot be deleted", r.status === 409);
d = await (await up(png, "b.png", "image/png")).json();
const url2 = d.url;
// Same image shared by a testimonial, so it must survive the gallery replacement
await A(`/api/admin/testimonials/${tid}`, { method: "PATCH", body: JSON.stringify({ imageUrl: url1 }) });
r = await A(`/api/admin/gallery/${gid}`, { method: "PATCH", body: JSON.stringify({ imageUrl: url2, altText: "Gold test swatch 2" }) });
check("Gallery image replaced", r.status === 200);
check("Old image kept while still shared elsewhere", (await fetch(BASE + url1)).status === 200);
await A(`/api/admin/testimonials/${tid}`, { method: "PATCH", body: JSON.stringify({ imageUrl: "" }) });
check("Old image deleted once no longer referenced", (await fetch(BASE + url1)).status === 404);
r = await A(`/api/admin/gallery/${gid}`, { method: "DELETE" });
check("Gallery delete removes its unreferenced upload", r.status === 200 && (await fetch(BASE + url2)).status === 404);

// Services CRUD + reorder
r = await A("/api/admin/services");
d = await r.json();
const ids = d.items.map((s) => s._id);
r = await A("/api/admin/services/reorder", { method: "POST", body: JSON.stringify({ ids: [...ids].reverse() }) });
check("Services reorder", r.status === 200);
const svcHtml = await (await fetch(BASE + "/services")).text();
check("Reorder reflected on public page", svcHtml.indexOf("Investment Property Financing") < svcHtml.indexOf("Home Purchase Mortgages"));
await A("/api/admin/services/reorder", { method: "POST", body: JSON.stringify({ ids }) });
r = await A(`/api/admin/services/${ids[0]}`, { method: "PATCH", body: JSON.stringify({ isPublished: false }) });
check("Service unpublish", r.status === 200 && !(await (await fetch(BASE + "/services")).text()).includes('id="home-purchase"'));
await A(`/api/admin/services/${ids[0]}`, { method: "PATCH", body: JSON.stringify({ isPublished: true }) });
d = await (await A(`/api/admin/services/${ids[0]}`)).json();
check("Toggle PATCH keeps other fields intact", (d.item?.shortDescription || "").length > 10 && (d.item?.benefits || []).length > 0 && !!d.item?.imageUrl);

// Dashboard page renders for admin
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
await ctx.addCookies(setCookies.map((c) => { const [nv] = c.split(";"); const i = nv.indexOf("="); return { name: nv.slice(0, i), value: nv.slice(i + 1), url: BASE }; }));
const ap = await ctx.newPage();
ap.on("pageerror", (e) => errors.push(`/admin ${e.message}`));
for (const p of ["/admin", "/admin/quotes", "/admin/consultations", "/admin/content", "/admin/settings", "/admin/testimonials"]) {
  const res = await ap.goto(BASE + p, { waitUntil: "networkidle" });
  check(`Admin page ${p} renders`, res?.status() === 200);
  if (p === "/admin" || p === "/admin/quotes") await ap.screenshot({ path: `${SHOTS}/admin${p.replace(/\//g, "-")}.png` });
}
// Logout invalidates session
r = await A("/api/auth/logout", { method: "POST" });
r = await fetch(BASE + "/api/admin/inquiries", { headers: { Cookie: cookie } });
check("Session invalid after logout", r.status === 401);

// SEO
const robots = await (await fetch(BASE + "/robots.txt")).text();
check("robots.txt disallows /admin and /api", robots.includes("Disallow: /admin") && robots.includes("Disallow: /api/"));
const sm = await (await fetch(BASE + "/sitemap.xml")).text();
check("sitemap lists 5 pages", (sm.match(/<url>/g) || []).length === 5);
const home = await (await fetch(BASE + "/")).text();
check("Home has title, canonical, JSON-LD", home.includes("<title>Mortgage Connect Canada | Mortgage Agent in Ontario</title>") && home.includes('rel="canonical"') && home.includes("FinancialService"));
check("No fake review schema", !/AggregateRating|"Review"/.test(home));

check("No browser console errors", errors.length === 0, errors.slice(0, 5).join(" | "));
await browser.close();
const failed = results.filter((x) => !x.ok);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
process.exit(failed.length ? 1 : 0);
