import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logoutAction } from "@/app/(auth)/actions";
import { DashboardNav } from "./nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-100 px-6 py-5">
          <Link href="/dashboard" className="text-lg font-bold text-brand-700">
            AgendaJá
          </Link>
          {user.business && (
            <p className="mt-1 truncate text-xs text-slate-500">
              {user.business.name}
            </p>
          )}
        </div>

        <DashboardNav hasBusiness={!!user.business} slug={user.business?.slug} />

        <div className="mt-auto border-t border-slate-100 p-4">
          <p className="mb-2 truncate px-2 text-xs text-slate-500">
            {user.email}
          </p>
          <form action={logoutAction}>
            <button type="submit" className="btn-secondary w-full text-sm">
              Sair
            </button>
          </form>
        </div>
      </aside>

      <div className="lg:pl-64">
        <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
      </div>
    </div>
  );
}
