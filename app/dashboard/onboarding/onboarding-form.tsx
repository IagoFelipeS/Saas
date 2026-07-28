"use client";

import { useFormState } from "react-dom";
import { createBusinessAction } from "../actions";
import type { FormState } from "../actions";
import { SubmitButton } from "@/components/submit-button";

export function OnboardingForm() {
  const [state, formAction] = useFormState<FormState, FormData>(
    createBusinessAction,
    undefined
  );

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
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
          className="input"
          placeholder="Ex: Barbearia do João"
        />
      </div>
      <div>
        <label className="label" htmlFor="phone">
          Telefone / WhatsApp (opcional)
        </label>
        <input
          id="phone"
          name="phone"
          type="text"
          className="input"
          placeholder="(11) 99999-9999"
        />
      </div>
      <div>
        <label className="label" htmlFor="description">
          Descrição (opcional)
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="input"
          placeholder="Conte um pouco sobre o seu negócio."
        />
      </div>
      <SubmitButton pendingText="Criando...">Criar meu negócio</SubmitButton>
    </form>
  );
}
