import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { HttpError } from "./auth";
import { zodErrors } from "./validation";

export const json = (data: unknown, status = 200, headers?: HeadersInit) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store", ...headers } });

/** Wraps a handler and converts known errors into safe JSON responses. */
export function handle<A extends unknown[]>(fn: (...args: A) => Promise<Response>) {
  return async (...args: A) => {
    try {
      return await fn(...args);
    } catch (err) {
      if (err instanceof HttpError) return json({ success: false, error: err.message }, err.status);
      if (err instanceof ZodError) return json({ success: false, error: "Please check the highlighted fields.", fields: zodErrors(err) }, 422);
      if (err instanceof SyntaxError) return json({ success: false, error: "Invalid request body." }, 400);
      const e = err as { code?: number; message?: string };
      if (e?.code === 11000) return json({ success: false, error: "A record with this value already exists." }, 409);
      console.error("[api]", err);
      if (e?.message?.includes("MONGODB_URI")) return json({ success: false, error: "The database is not configured yet. Please call or email us directly." }, 503);
      return json({ success: false, error: "Something went wrong. Please try again or contact us directly." }, 500);
    }
  };
}

export async function readJson(req: Request, maxBytes = 64_000) {
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "Request too large.");
  return JSON.parse(text) as unknown;
}
