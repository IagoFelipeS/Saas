import { requireBusiness } from "@/lib/auth";
import { SettingsForm } from "./settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await requireBusiness();
  const business = user.business;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Configurações</h1>
        <p className="mt-1 text-slate-600">
          Edite as informações do seu negócio e o link da sua página pública.
        </p>
      </div>

      <div className="card max-w-xl">
        <SettingsForm
          business={{
            name: business.name,
            slug: business.slug,
            description: business.description,
            phone: business.phone,
          }}
        />
      </div>
    </div>
  );
}
