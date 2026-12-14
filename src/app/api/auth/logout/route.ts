import { handle, json } from "@/lib/api";
import { assertSameOrigin, destroySession } from "@/lib/auth";
export const runtime = "nodejs";
export const POST = handle(async (req: Request) => {
  assertSameOrigin(req);
  await destroySession();
  return json({ success: true });
});
