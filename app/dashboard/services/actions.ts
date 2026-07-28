"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireBusiness } from "@/lib/auth";

export type ServiceFormState = { error?: string } | undefined;

const serviceSchema = z.object({
  name: z.string().min(2, "Informe o nome do serviço."),
  durationMin: z.coerce
    .number()
    .int()
    .min(5, "Duração mínima de 5 minutos.")
    .max(600, "Duração máxima de 10 horas."),
  price: z.coerce.number().min(0, "Preço inválido."),
});

export async function createServiceAction(
  _prev: ServiceFormState,
  formData: FormData
): Promise<ServiceFormState> {
  const user = await requireBusiness();

  const parsed = serviceSchema.safeParse({
    name: formData.get("name"),
    durationMin: formData.get("durationMin"),
    price: formData.get("price"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }

  const { name, durationMin, price } = parsed.data;

  await prisma.service.create({
    data: {
      businessId: user.business.id,
      name,
      durationMin,
      priceCents: Math.round(price * 100),
    },
  });

  revalidatePath("/dashboard/services");
  return undefined;
}

export async function toggleServiceAction(formData: FormData): Promise<void> {
  const user = await requireBusiness();
  const id = String(formData.get("id"));

  const service = await prisma.service.findFirst({
    where: { id, businessId: user.business.id },
  });
  if (!service) return;

  await prisma.service.update({
    where: { id: service.id },
    data: { active: !service.active },
  });
  revalidatePath("/dashboard/services");
}

export async function deleteServiceAction(formData: FormData): Promise<void> {
  const user = await requireBusiness();
  const id = String(formData.get("id"));

  const service = await prisma.service.findFirst({
    where: { id, businessId: user.business.id },
  });
  if (!service) return;

  // Se houver agendamentos, apenas desativa; senão, remove.
  const apptCount = await prisma.appointment.count({
    where: { serviceId: service.id },
  });

  if (apptCount > 0) {
    await prisma.service.update({
      where: { id: service.id },
      data: { active: false },
    });
  } else {
    await prisma.service.delete({ where: { id: service.id } });
  }

  revalidatePath("/dashboard/services");
}
