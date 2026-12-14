import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const admin = await getAdmin().catch(() => null);
  if (admin) redirect("/admin");
  return (
    <main className="grid min-h-screen place-items-center bg-[#0B151F] px-4">
      <div className="w-full max-w-sm rounded-md border border-[#D4AF37]/30 bg-white p-8 shadow-2xl">
        <p className="eyebrow text-gold-deep">Mortgage Connect Canada</p>
        <h1 className="mt-2 font-serif text-3xl">Admin sign in</h1>
        <LoginForm />
      </div>
    </main>
  );
}
