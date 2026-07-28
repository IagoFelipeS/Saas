"use client";

import { useFormState } from "react-dom";
import { signupAction, type AuthState } from "../actions";
import { SubmitButton } from "@/components/submit-button";

export function SignupForm() {
  const [state, formAction] = useFormState<AuthState, FormData>(
    signupAction,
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
          Seu nome
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="input"
          placeholder="Maria Silva"
        />
      </div>
      <div>
        <label className="label" htmlFor="email">
          E-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="input"
          placeholder="voce@exemplo.com"
        />
      </div>
      <div>
        <label className="label" htmlFor="password">
          Senha
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          className="input"
          placeholder="Mínimo 6 caracteres"
        />
      </div>
      <SubmitButton pendingText="Criando conta...">
        Criar conta grátis
      </SubmitButton>
    </form>
  );
}
