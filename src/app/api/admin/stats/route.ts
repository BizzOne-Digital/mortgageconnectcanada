import { handle, json } from "@/lib/api";
import { requireAdminApi } from "@/lib/auth";
import { getDashboardStats } from "@/services/stats.service";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const GET = handle(async (req: Request) => {
  await requireAdminApi(req);
  return json({ success: true, ...(await getDashboardStats()) });
});
