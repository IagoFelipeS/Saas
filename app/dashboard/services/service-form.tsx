"use client";

import { useEffect, useRef } from "react";
import { useFormState } from "react-dom";
import { createServiceAction, type ServiceFormState } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export function ServiceForm() {
  const [state, formAction] = useFormState<ServiceFormState, FormData>(
    createServiceAction,
    undefined
  );
  const formRef = useRef<HTMLFormElement>(null);

  // Limpa o formulário após um envio bem-sucedido (sem erro).
  useEffect(() => {
    if (state === undefined) {
      formRef.current?.reset();
    }
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      <div>
        <label className="label" htmlFor="name">
          Nome do serviço
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="input"
          placeholder="Ex: Corte de cabelo"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="durationMin">
            Duração (min)
          </label>
          <input
            id="durationMin"
            name="durationMin"
            type="number"
            min={5}
            step={5}
            defaultValue={30}
            required
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="price">
            Preço (R$)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min={0}
            step="0.01"
            defaultValue={0}
            className="input"
          />
        </div>
      </div>
      <SubmitButton pendingText="Salvando...">Adicionar serviço</SubmitButton>
    </form>
  );
}
