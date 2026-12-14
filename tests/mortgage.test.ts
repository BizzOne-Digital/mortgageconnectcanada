import { describe, expect, it } from "vitest";
import { calcMortgage, minimumDownPayment, periodicRate } from "../src/lib/mortgage";

describe("Canadian mortgage math (semi-annual compounding)", () => {
  it("matches a known monthly payment: $500,000 @ 5% / 25 yrs ≈ $2,908.02", () => {
    const r = calcMortgage({ price: 600_000, down: 100_000, ratePct: 5, years: 25, frequency: "monthly" });
    expect(r.principal).toBe(500_000);
    expect(r.payment).toBeCloseTo(2908.02, 1);
    expect(r.payments).toBe(300);
    expect(r.downPct).toBeCloseTo(16.67, 1);
  });
  it("monthly periodic rate converts via (1+j/2)^(1/6)-1", () => {
    expect(periodicRate(6, 12)).toBeCloseTo(Math.pow(1.03, 1 / 6) - 1, 12);
  });
  it("biweekly payment ≈ monthly × 12 / 26 (not accelerated)", () => {
    const base = { price: 500_000, down: 0, ratePct: 4.5, years: 25 };
    const m = calcMortgage({ ...base, frequency: "monthly" }).payment;
    const b = calcMortgage({ ...base, frequency: "biweekly" }).payment;
    expect(Math.abs(b - (m * 12) / 26) / b).toBeLessThan(0.005);
  });
  it("handles 0% rate and full down payment", () => {
    expect(calcMortgage({ price: 300_000, down: 0, ratePct: 0, years: 25, frequency: "monthly" }).payment).toBeCloseTo(1000, 6);
    expect(calcMortgage({ price: 300_000, down: 300_000, ratePct: 5, years: 25, frequency: "weekly" }).payment).toBe(0);
  });
  it("total interest = payments - principal", () => {
    const r = calcMortgage({ price: 400_000, down: 80_000, ratePct: 5.2, years: 30, frequency: "semi-monthly" });
    expect(r.totalInterest).toBeCloseTo(r.payment * r.payments - r.principal, 4);
  });
  it("minimum down payment tiers", () => {
    expect(minimumDownPayment(400_000)).toBe(20_000);
    expect(minimumDownPayment(800_000)).toBe(55_000);
    expect(minimumDownPayment(1_600_000)).toBe(320_000);
  });
});
