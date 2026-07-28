"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/dashboard", label: "Início", exact: true },
  { href: "/dashboard/appointments", label: "Agendamentos" },
  { href: "/dashboard/services", label: "Serviços" },
  { href: "/dashboard/schedule", label: "Horários" },
  { href: "/dashboard/settings", label: "Configurações" },
];

export function DashboardNav({
  hasBusiness,
  slug,
}: {
  hasBusiness: boolean;
  slug?: string;
}) {
  const pathname = usePathname();

  return (
    <nav className="flex-1 space-y-1 px-3 py-4">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
              active
                ? "bg-brand-50 text-brand-700"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            {link.label}
          </Link>
        );
      })}

      {hasBusiness && slug && (
        <a
          href={`/${slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block rounded-lg border border-dashed border-brand-200 px-3 py-2 text-sm font-medium text-brand-700 hover:bg-brand-50"
        >
          Ver página pública ↗
        </a>
      )}
    </nav>
  );
}
