import { BriefcaseBusiness, Building2, Calculator, Coins, HandCoins, House, KeyRound, Landmark, RefreshCw, ShieldCheck, type LucideProps } from "lucide-react";
import type { IconName } from "@/constants/site";

const MAP = { House, KeyRound, RefreshCw, Coins, BriefcaseBusiness, Building2, Landmark, ShieldCheck, Calculator, HandCoins };

export function ServiceIcon({ name, ...props }: { name: IconName | string } & LucideProps) {
  const C = MAP[name as IconName] ?? House;
  return <C aria-hidden="true" strokeWidth={1.4} {...props} />;
}
