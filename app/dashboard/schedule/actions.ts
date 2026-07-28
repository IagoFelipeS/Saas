"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireBusiness } from "@/lib/auth";
import { timeToMinutes } from "@/lib/format";

export type ScheduleState = { error?: string; success?: string } | undefined;

export async function saveScheduleAction(
  _prev: ScheduleState,
  formData: FormData
): Promise<ScheduleState> {
  const user = await requireBusiness();

  const blocks: { weekday: number; startMinute: number; endMinute: number }[] =
    [];

  for (let weekday = 0; weekday < 7; weekday++) {
    const enabled = formData.get(`enabled-${weekday}`) === "on";
    if (!enabled) continue;

    const start = String(formData.get(`start-${weekday}`) ?? "");
    const end = String(formData.get(`end-${weekday}`) ?? "");
    if (!start || !end) continue;

    const startMinute = timeToMinutes(start);
    const endMinute = timeToMinutes(end);

    if (endMinute <= startMinute) {
      return {
        error: `O horário de término deve ser após o de início (dia ${weekday}).`,
      };
    }

    blocks.push({ weekday, startMinute, endMinute });
  }

  // Substitui todos os horários do negócio.
  await prisma.$transaction([
    prisma.workingHour.deleteMany({ where: { businessId: user.business.id } }),
    ...(blocks.length > 0
      ? [
          prisma.workingHour.createMany({
            data: blocks.map((b) => ({ ...b, businessId: user.business.id })),
          }),
        ]
      : []),
  ]);

  revalidatePath("/dashboard/schedule");
  return { success: "Horários salvos com sucesso." };
}
