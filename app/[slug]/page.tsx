import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BookingWidget } from "./booking-widget";

export const dynamic = "force-dynamic";

async function getBusiness(slug: string) {
  return prisma.business.findUnique({
    where: { slug },
    include: {
      services: {
        where: { active: true },
        orderBy: { createdAt: "asc" },
      },
      workingHours: true,
    },
  });
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const business = await getBusiness(params.slug);
  if (!business) return { title: "Página não encontrada" };
  return {
    title: `${business.name} — Agende online`,
    description:
      business.description ?? `Agende um horário com ${business.name}.`,
  };
}

export default async function PublicBookingPage({
  params,
}: {
  params: { slug: string };
}) {
  const business = await getBusiness(params.slug);
  if (!business) notFound();

  const availableWeekdays = business.workingHours.map((h) => h.weekday);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-2xl px-4 py-10">
        {/* Cabeçalho do negócio */}
        <header className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-bold text-white">
            {business.name.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{business.name}</h1>
          {business.description && (
            <p className="mx-auto mt-2 max-w-md text-slate-600">
              {business.description}
            </p>
          )}
          {business.phone && (
            <p className="mt-2 text-sm text-slate-500">📞 {business.phone}</p>
          )}
        </header>

        {business.services.length === 0 ? (
          <div className="card text-center text-slate-500">
            Este estabelecimento ainda não cadastrou serviços disponíveis para
            agendamento.
          </div>
        ) : (
          <BookingWidget
            businessId={business.id}
            services={business.services.map((s) => ({
              id: s.id,
              name: s.name,
              durationMin: s.durationMin,
              priceCents: s.priceCents,
            }))}
            availableWeekdays={availableWeekdays}
          />
        )}

        <footer className="mt-10 text-center text-xs text-slate-400">
          Agendamento por{" "}
          <a href="/" className="font-medium text-brand-600">
            AgendaJá
          </a>
        </footer>
      </div>
    </main>
  );
}
