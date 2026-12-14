// Canadian mortgage payment math.
// Fixed-rate Canadian mortgages compound semi-annually (Interest Act), so the nominal annual
// rate is converted to an effective rate per payment period before applying the annuity formula.

export type Frequency = "monthly" | "semi-monthly" | "biweekly" | "weekly";
export const PERIODS_PER_YEAR: Record<Frequency, number> = { monthly: 12, "semi-monthly": 24, biweekly: 26, weekly: 52 };

export function periodicRate(annualRatePct: number, perYear: number) {
  const j = annualRatePct / 100;
  return Math.pow(1 + j / 2, 2 / perYear) - 1;
}

export function calcMortgage(input: { price: number; down: number; ratePct: number; years: number; frequency: Frequency }) {
  const price = Math.max(0, input.price || 0);
  const down = Math.min(Math.max(0, input.down || 0), price);
  const principal = price - down;
  const n = PERIODS_PER_YEAR[input.frequency];
  const N = Math.round(Math.max(1, input.years) * n);
  const r = periodicRate(Math.max(0, input.ratePct || 0), n);
  const payment = principal === 0 ? 0 : r === 0 ? principal / N : (principal * r) / (1 - Math.pow(1 + r, -N));
  const totalPaid = payment * N;
  return {
    principal,
    payment,
    totalInterest: Math.max(0, totalPaid - principal),
    totalPaid,
    downPct: price > 0 ? (down / price) * 100 : 0,
    payments: N,
  };
}

/** Minimum down payment rules for insured purchases in Canada (purchase price under $1.5M). Informational only. */
export function minimumDownPayment(price: number) {
  if (price <= 0) return 0;
  if (price >= 1_500_000) return price * 0.2;
  if (price <= 500_000) return price * 0.05;
  return 25_000 + (price - 500_000) * 0.1;
}
