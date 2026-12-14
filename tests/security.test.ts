import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { FILENAME_RE, FOLDER_RE, parseUploadUrl, sniffImage } from "../src/lib/uploads";
import { contactSchema, consultationSchema, quoteSchema } from "../src/lib/validation";
import { escapeHtml, escapeRegex } from "../src/lib/utils";

describe("upload validation", () => {
  it("detects real image signatures and rejects others", () => {
    expect(sniffImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.mime).toBe("image/jpeg");
    expect(sniffImage(Buffer.from("89504e470d0a1a0a0000000000000000", "hex"))?.mime).toBe("image/png");
    expect(sniffImage(Buffer.from("RIFF\0\0\0\0WEBPVP8 ", "latin1"))?.mime).toBe("image/webp");
    expect(sniffImage(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>', "utf8"))).toBeNull();
    expect(sniffImage(Buffer.from("MZ\x90\0\x03\0\0\0\x04\0\0\0", "latin1"))).toBeNull();
  });
  it("whitelists folders and UUID filenames; blocks traversal", () => {
    expect(FOLDER_RE.test("gallery")).toBe(true);
    expect(FOLDER_RE.test("../etc")).toBe(false);
    expect(FILENAME_RE.test("0b8c7e5a-1f2d-4c3b-9a8e-123456789abc.webp")).toBe(true);
    expect(FILENAME_RE.test("../../x.webp")).toBe(false);
    expect(FILENAME_RE.test("a.svg")).toBe(false);
    expect(parseUploadUrl("/api/uploads/pages/0b8c7e5a-1f2d-4c3b-9a8e-123456789abc.webp")).toEqual({ folder: "pages", filename: "0b8c7e5a-1f2d-4c3b-9a8e-123456789abc.webp" });
    expect(parseUploadUrl("/api/uploads/pages/../x")).toBeNull();
    expect(parseUploadUrl("/images/hero/hero-desktop.webp")).toBeNull();
  });
});

describe("form validation", () => {
  const base = { fullName: "Jane Doe", email: "jane@example.com", phone: "647-555-0101", mortgageService: "Refinancing", consent: true };
  it("accepts a valid quote and parses money", () => {
    const r = quoteSchema.parse({ ...base, estimatedMortgageAmount: "$450,000" });
    expect(r.estimatedMortgageAmount).toBe(450000);
  });
  it("requires consent and a valid service", () => {
    expect(quoteSchema.safeParse({ ...base, consent: false }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...base, mortgageService: "Crypto" }).success).toBe(false);
  });
  it("rejects operator objects (NoSQL injection) in fields", () => {
    expect(contactSchema.safeParse({ ...base, email: { $gt: "" } }).success).toBe(false);
  });
  it("validates consultation date/time", () => {
    expect(consultationSchema.safeParse({ ...base, preferredDate: "2027-01-05", preferredTime: "Morning (9am–12pm)" }).success).toBe(true);
    expect(consultationSchema.safeParse({ ...base, preferredDate: "tomorrow", preferredTime: "Morning (9am–12pm)" }).success).toBe(false);
  });
  it("rejects filled honeypot", () => {
    expect(quoteSchema.safeParse({ ...base, company: "spam inc" }).success).toBe(false);
  });
});

describe("escaping", () => {
  it("escapes HTML and regex", () => {
    expect(escapeHtml('<img src=x onerror="a">')).toBe("&lt;img src=x onerror=&quot;a&quot;&gt;");
    expect(new RegExp(escapeRegex("a.*(b")).test("a.*(b")).toBe(true);
  });
});
