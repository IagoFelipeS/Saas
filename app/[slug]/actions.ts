"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { timeToMinutes } from "@/lib/format";
import {
  dateAtMinute,
  generateSlots,
  weekdayOf,
  type BusyInterval,
} from "@/lib/availability";

// ISO date "YYYY-MM-DD"
const dateStr = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.");

async function loadContext(businessId: string, serviceId: string, date: string) {
  const service = await prisma.service.findFirst({
    where: { id: serviceId, businessId, active: true },
  });
  if (!service) return null;

  const weekday = weekdayOf(date);
  const workingHour = await prisma.workingHour.findUnique({
    where: { businessId_weekday: { businessId, weekday } },
  });

  // Agendamentos do dia (não cancelados) para checar conflitos.
  const dayStart = dateAtMinute(date, 0);
  const dayEnd = dateAtMinute(date, 24 * 60);
  const appts = await prisma.appointment.findMany({
    where: {
      businessId,
      status: { not: "CANCELLED" },
      startAt: { gte: dayStart, lt: dayEnd },
    },
    select: { startAt: true, endAt: true },
  });

  const busy: BusyInterval[] = appts.map((a) => ({
    startAt: a.startAt,
    endAt: a.endAt,
  }));

  return { service, workingHour, busy };
}

export async function getSlotsAction(input: {
  businessId: string;
  serviceId: string;
  date: string;
}): Promise<{ times: string[] }> {
  const parsedDate = dateStr.safeParse(input.date);
  if (!parsedDate.success) return { times: [] };

  const ctx = await loadContext(input.businessId, input.serviceId, input.date);
  if (!ctx) return { times: [] };

  const slots = generateSlots({
    dateStr: input.date,
    durationMin: ctx.service.durationMin,
    workingBlock: ctx.workingHour
      ? {
          weekday: ctx.workingHour.weekday,
          startMinute: ctx.workingHour.startMinute,
          endMinute: ctx.workingHour.endMinute,
        }
      : null,
    busy: ctx.busy,
  });

  return { times: slots.filter((s) => s.available).map((s) => s.time) };
}

const bookingSchema = z.object({
  businessId: z.string().min(1),
  serviceId: z.string().min(1),
  date: dateStr,
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido."),
  customerName: z.string().min(2, "Informe seu nome."),
  customerPhone: z.string().min(8, "Informe um telefone válido."),
  customerEmail: z
    .string()
    .email("E-mail inválido.")
    .optional()
    .or(z.literal("")),
  notes: z.string().max(280).optional().or(z.literal("")),
});

export type BookingResult =
  | { ok: true; startAt: string; serviceName: string }
  | { ok: false; error: string };

export async function createBookingAction(input: {
  businessId: string;
  serviceId: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  notes?: string;
}): Promise<BookingResult> {
  const parsed = bookingSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }
  const data = parsed.data;

  const ctx = await loadContext(data.businessId, data.serviceId, data.date);
  if (!ctx || !ctx.workingHour) {
    return { ok: false, error: "Serviço ou horário indisponível." };
  }

  const startMinute = timeToMinutes(data.time);
  const endMinute = startMinute + ctx.service.durationMin;

  // Dentro do horário de funcionamento?
  if (
    startMinute < ctx.workingHour.startMinute ||
    endMinute > ctx.workingHour.endMinute
  ) {
    return { ok: false, error: "Horário fora do período de atendimento." };
  }

  const startAt = dateAtMinute(data.date, startMinute);
  const endAt = dateAtMinute(data.date, endMinute);

  // No passado?
  if (startAt.getTime() <= Date.now()) {
    return { ok: false, error: "Este horário já passou. Escolha outro." };
  }

  // Conflito (revalidação anti-corrida)?
  const conflict = ctx.busy.some(
    (b) => startAt < b.endAt && b.startAt < endAt
  );
  if (conflict) {
    return {
      ok: false,
      error: "Este horário acabou de ser reservado. Escolha outro.",
    };
  }

  await prisma.appointment.create({
    data: {
      businessId: data.businessId,
      serviceId: data.serviceId,
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      customerEmail: data.customerEmail || null,
      notes: data.notes || null,
      startAt,
      endAt,
      status: "PENDING",
    },
  });

  return {
    ok: true,
    startAt: startAt.toISOString(),
    serviceName: ctx.service.name,
  };
}
