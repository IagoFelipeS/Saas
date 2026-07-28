"use client";

import { useFormState } from "react-dom";
import { updateBusinessAction, type FormState } from "../actions";
import { SubmitButton } from "@/components/submit-button";

export function SettingsForm({
  business,
}: {
  business: {
    name: string;
    slug: string;
    description: string | null;
    phone: string | null;
  };
}) {
  const [state, formAction] = useFormState<FormState, FormData>(
    updateBusinessAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </p>
      )}
      <div>
        <label className="label" htmlFor="name">
          Nome do negócio
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          defaultValue={business.name}
          className="input"
        />
      </div>
      <div>
        <label className="label" htmlFor="slug">
          Link da página (slug)
        </label>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-400">/</span>
          <input
            id="slug"
            name="slug"
            type="text"
            required
            defaultValue={business.slug}
            className="input"
          />
        </div>
        <p className="mt-1 text-xs text-slate-500">
          Este é o endereço público da sua página de agendamento.
        </p>
      </div>
      <div>
        <label className="label" htmlFor="phone">
          Telefone / WhatsApp
        </label>
        <input
          id="phone"
          name="phone"
          type="text"
          defaultValue={business.phone ?? ""}
          className="input"
          placeholder="(11) 99999-9999"
        />
      </div>
      <div>
        <label className="label" htmlFor="description">
          Descrição
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          defaultValue={business.description ?? ""}
          className="input"
        />
      </div>
      <SubmitButton className="btn-primary" pendingText="Salvando...">
        Salvar alterações
      </SubmitButton>
    </form>
  );
}
