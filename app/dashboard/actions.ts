"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { slugify } from "@/lib/slug";

export type FormState = { error?: string; success?: string } | undefined;

const DEFAULT_HOURS = [1, 2, 3, 4, 5].map((weekday) => ({
  weekday,
  startMinute: 9 * 60,
  endMinute: 18 * 60,
}));

async function uniqueSlug(base: string, ignoreBusinessId?: string): Promise<string> {
  const root = slugify(base) || "negocio";
  let candidate = root;
  let n = 1;
  // tenta root, root-2, root-3, ...
  // (loop pequeno; slugs colidem raramente)
  while (true) {
    const existing = await prisma.business.findUnique({
      where: { slug: candidate },
    });
    if (!existing || existing.id === ignoreBusinessId) return candidate;
    n += 1;
    candidate = `${root}-${n}`;
  }
}

const businessSchema = z.object({
  name: z.string().min(2, "Informe o nome do negócio."),
  description: z.string().max(280).optional().or(z.literal("")),
  phone: z.string().max(30).optional().or(z.literal("")),
});

export async function createBusinessAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireUser();
  if (user.business) redirect("/dashboard");

  const parsed = businessSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    phone: formData.get("phone"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }

  const { name, description, phone } = parsed.data;
  const slug = await uniqueSlug(name);

  await prisma.business.create({
    data: {
      name,
      slug,
      description: description || null,
      phone: phone || null,
      ownerId: user.id,
      workingHours: { create: DEFAULT_HOURS },
    },
  });

  redirect("/dashboard");
}

const settingsSchema = businessSchema.extend({
  slug: z
    .string()
    .min(3, "O link deve ter ao menos 3 caracteres.")
    .transform((v) => slugify(v)),
});

export async function updateBusinessAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const user = await requireUser();
  if (!user.business) redirect("/dashboard/onboarding");

  const parsed = settingsSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    phone: formData.get("phone"),
    slug: formData.get("slug"),
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? "Dados inválidos." };
  }

  const { name, description, phone, slug } = parsed.data;
  const finalSlug = await uniqueSlug(slug || name, user.business.id);

  await prisma.business.update({
    where: { id: user.business.id },
    data: {
      name,
      slug: finalSlug,
      description: description || null,
      phone: phone || null,
    },
  });

  revalidatePath("/dashboard/settings");
  return { success: "Configurações salvas com sucesso." };
}
