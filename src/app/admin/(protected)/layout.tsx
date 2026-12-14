import { requireAdminPage } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminUiProvider } from "@/components/admin/ui";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// Server-side authorization for every protected admin page (middleware is only a fast redirect).
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <AdminUiProvider>
      <AdminNav name={admin.name} />
      <main className="p-4 sm:p-6 lg:ml-64 lg:p-8">{children}</main>
    </AdminUiProvider>
  );
}
