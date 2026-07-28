import "server-only";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import type { Business, User } from "@prisma/client";

export type CurrentUser = User & { business: Business | null };

/**
 * Retorna o usuário logado (ou null). Não redireciona.
 */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { business: true },
  });
  return user;
}

/**
 * Garante que há um usuário logado. Redireciona para /login caso contrário.
 */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

/**
 * Garante usuário logado COM negócio criado.
 * Redireciona para o onboarding se ainda não houver negócio.
 */
export async function requireBusiness(): Promise<
  CurrentUser & { business: Business }
> {
  const user = await requireUser();
  if (!user.business) redirect("/dashboard/onboarding");
  return user as CurrentUser & { business: Business };
}
