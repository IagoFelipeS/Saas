import { requireBusiness } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ScheduleForm } from "./schedule-form";

export const dynamic = "force-dynamic";

export default async function SchedulePage() {
  const user = await requireBusiness();
  const hours = await prisma.workingHour.findMany({
    where: { businessId: user.business.id },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Horários de atendimento
        </h1>
        <p className="mt-1 text-slate-600">
          Marque os dias em que você atende e defina os horários. Os clientes só
          poderão agendar dentro desses períodos.
        </p>
      </div>

      <div className="card">
        <ScheduleForm
          initial={hours.map((h) => ({
            weekday: h.weekday,
            startMinute: h.startMinute,
            endMinute: h.endMinute,
          }))}
        />
      </div>
    </div>
  );
}
