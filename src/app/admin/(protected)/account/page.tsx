import { requireAdminPage } from "@/lib/auth";
import { AccountForm } from "@/components/admin/AccountForm";
export default async function Page() { const a = await requireAdminPage(); return <AccountForm name={a.name} email={a.email} />; }
