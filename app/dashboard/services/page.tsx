import { requireBusiness } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, formatDuration } from "@/lib/format";
import { ServiceForm } from "./service-form";
import { toggleServiceAction, deleteServiceAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const user = await requireBusiness();
  const services = await prisma.service.findMany({
    where: { businessId: user.business.id },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Serviços</h1>
        <p className="mt-1 text-slate-600">
          Cadastre os serviços que seus clientes poderão agendar.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Lista */}
        <div>
          {services.length === 0 ? (
            <div className="card text-center text-sm text-slate-500">
              Nenhum serviço cadastrado ainda. Use o formulário ao lado para
              adicionar o primeiro.
            </div>
          ) : (
            <div className="card divide-y divide-slate-100 p-0">
              {services.map((service) => (
                <div
                  key={service.id}
                  className="flex items-center justify-between gap-4 px-6 py-4"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {service.name}
                      {!service.active && (
                        <span className="ml-2 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                          Inativo
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-slate-500">
                      {formatDuration(service.durationMin)} ·{" "}
                      {formatPrice(service.priceCents)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <form action={toggleServiceAction}>
                      <input type="hidden" name="id" value={service.id} />
                      <button
                        type="submit"
                        className="text-sm font-medium text-slate-600 hover:text-slate-900"
                      >
                        {service.active ? "Desativar" : "Ativar"}
                      </button>
                    </form>
                    <form action={deleteServiceAction}>
                      <input type="hidden" name="id" value={service.id} />
                      <button
                        type="submit"
                        className="text-sm font-medium text-red-600 hover:text-red-700"
                      >
                        Excluir
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Formulário */}
        <div>
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">
              Novo serviço
            </h2>
            <ServiceForm />
          </div>
        </div>
      </div>
    </div>
  );
}
