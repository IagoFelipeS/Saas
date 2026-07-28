"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusiness } from "@/lib/auth";
import type { AppointmentStatus } from "@prisma/client";

const VALID: AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "COMPLETED",
];

export async function setAppointmentStatusAction(
  formData: FormData
): Promise<void> {
  const user = await requireBusiness();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as AppointmentStatus;

  if (!VALID.includes(status)) return;

  const appt = await prisma.appointment.findFirst({
    where: { id, businessId: user.business.id },
  });
  if (!appt) return;

  await prisma.appointment.update({
    where: { id: appt.id },
    data: { status },
  });

  revalidatePath("/dashboard/appointments");
  revalidatePath("/dashboard");
}
