import Link from "next/link";
import { requireBusiness } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, APPOINTMENT_STATUS_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardHome() {
  const user = await requireBusiness();
  const business = user.business;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const [servicesCount, todayCount, upcoming] = await Promise.all([
    prisma.service.count({ where: { businessId: business.id, active: true } }),
    prisma.appointment.count({
      where: {
        businessId: business.id,
        startAt: { gte: startOfDay, lte: endOfDay },
        status: { not: "CANCELLED" },
      },
    }),
    prisma.appointment.findMany({
      where: {
        businessId: business.id,
        startAt: { gte: new Date() },
        status: { not: "CANCELLED" },
      },
      include: { service: true },
      orderBy: { startAt: "asc" },
      take: 5,
    }),
  ]);

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const publicUrl = `${appUrl}/${business.slug}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Olá, {user.name.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-slate-600">
          Aqui está um resumo do seu negócio hoje.
        </p>
      </div>

      {/* Link público */}
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-700">
            Sua página de agendamento
          </p>
          <p className="text-sm text-brand-700">{publicUrl}</p>
        </div>
        <Link
          href={`/${business.slug}`}
          target="_blank"
          className="btn-secondary"
        >
          Abrir página
        </Link>
      </div>

      {/* Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card">
          <p className="text-sm text-slate-500">Agendamentos hoje</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">{todayCount}</p>
        </div>
        <div className="card">
          <p className="text-sm text-slate-500">Serviços ativos</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {servicesCount}
          </p>
        </div>
      </div>

      {/* Próximos agendamentos */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Próximos agendamentos
          </h2>
          <Link
            href="/dashboard/appointments"
            className="text-sm font-medium text-brand-700"
          >
            Ver todos
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="card text-center text-sm text-slate-500">
            {servicesCount === 0 ? (
              <>
                Você ainda não tem serviços cadastrados.{" "}
                <Link
                  href="/dashboard/services"
                  className="font-medium text-brand-700"
                >
                  Cadastrar serviço
                </Link>
              </>
            ) : (
              "Nenhum agendamento futuro por enquanto."
            )}
          </div>
        ) : (
          <div className="card divide-y divide-slate-100 p-0">
            {upcoming.map((appt) => (
              <div
                key={appt.id}
                className="flex items-center justify-between px-6 py-4"
              >
                <div>
                  <p className="font-medium text-slate-900">
                    {appt.customerName}
                  </p>
                  <p className="text-sm text-slate-500">
                    {appt.service.name} · {formatPrice(appt.service.priceCents)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-slate-900">
                    {appt.startAt.toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-xs text-slate-500">
                    {APPOINTMENT_STATUS_LABELS[appt.status]}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
