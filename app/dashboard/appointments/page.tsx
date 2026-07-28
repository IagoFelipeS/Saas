import { requireBusiness } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDuration } from "@/lib/format";
import type { Appointment, Service } from "@prisma/client";
import { StatusBadge } from "./status-badge";
import { setAppointmentStatusAction } from "./actions";

export const dynamic = "force-dynamic";

type AppointmentWithService = Appointment & { service: Service };

function StatusButton({
  id,
  status,
  label,
  className,
}: {
  id: string;
  status: string;
  label: string;
  className: string;
}) {
  return (
    <form action={setAppointmentStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}

function AppointmentRow({
  appt,
  muted,
}: {
  appt: AppointmentWithService;
  muted?: boolean;
}) {
  const canAct = appt.status !== "CANCELLED" && appt.status !== "COMPLETED";
  return (
    <div
      className={`flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between ${
        muted ? "opacity-80" : ""
      }`}
    >
      <div>
        <div className="flex items-center gap-2">
          <p className="font-medium text-slate-900">{appt.customerName}</p>
          <StatusBadge status={appt.status} />
        </div>
        <p className="text-sm text-slate-500">
          {appt.service.name} · {formatDuration(appt.service.durationMin)} ·{" "}
          {formatPrice(appt.service.priceCents)}
        </p>
        {appt.customerPhone && (
          <p className="text-sm text-slate-500">📞 {appt.customerPhone}</p>
        )}
      </div>

      <div className="flex flex-col items-start gap-2 sm:items-end">
        <p className="text-sm font-medium text-slate-900">
          {appt.startAt.toLocaleString("pt-BR", {
            weekday: "short",
            day: "2-digit",
            month: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
        {canAct && (
          <div className="flex gap-3">
            {appt.status === "PENDING" && (
              <StatusButton
                id={appt.id}
                status="CONFIRMED"
                label="Confirmar"
                className="text-sm font-medium text-brand-700 hover:text-brand-800"
              />
            )}
            <StatusButton
              id={appt.id}
              status="COMPLETED"
              label="Concluir"
              className="text-sm font-medium text-green-700 hover:text-green-800"
            />
            <StatusButton
              id={appt.id}
              status="CANCELLED"
              label="Cancelar"
              className="text-sm font-medium text-red-600 hover:text-red-700"
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Section({
  title,
  appointments,
  emptyText,
  muted,
}: {
  title: string;
  appointments: AppointmentWithService[];
  emptyText: string;
  muted?: boolean;
}) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-semibold text-slate-900">{title}</h2>
      {appointments.length === 0 ? (
        <div className="card text-center text-sm text-slate-500">
          {emptyText}
        </div>
      ) : (
        <div className="card divide-y divide-slate-100 p-0">
          {appointments.map((appt) => (
            <AppointmentRow key={appt.id} appt={appt} muted={muted} />
          ))}
        </div>
      )}
    </div>
  );
}

export default async function AppointmentsPage() {
  const user = await requireBusiness();

  const now = new Date();
  const appointments = await prisma.appointment.findMany({
    where: { businessId: user.business.id },
    include: { service: true },
    orderBy: { startAt: "desc" },
    take: 100,
  });

  const upcoming = appointments
    .filter((a) => a.startAt >= now && a.status !== "CANCELLED")
    .sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
  const past = appointments.filter(
    (a) => a.startAt < now || a.status === "CANCELLED"
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Agendamentos</h1>
        <p className="mt-1 text-slate-600">
          Confirme, conclua ou cancele os agendamentos do seu negócio.
        </p>
      </div>

      <Section
        title="Próximos"
        appointments={upcoming}
        emptyText="Nenhum agendamento futuro."
      />
      <Section
        title="Histórico"
        appointments={past}
        emptyText="Nenhum agendamento anterior."
        muted
      />
    </div>
  );
}
