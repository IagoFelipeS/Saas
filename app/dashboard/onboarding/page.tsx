import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { OnboardingForm } from "./onboarding-form";

export default async function OnboardingPage() {
  const user = await requireUser();
  if (user.business) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-2xl font-bold text-slate-900">
        Vamos configurar seu negócio
      </h1>
      <p className="mt-2 text-slate-600">
        Só precisamos de algumas informações para criar sua página de
        agendamentos.
      </p>
      <div className="card mt-6">
        <OnboardingForm />
      </div>
    </div>
  );
}
