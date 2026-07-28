"use client";

import { useFormState } from "react-dom";
import { loginAction, type AuthState } from "../actions";
import { SubmitButton } from "@/components/submit-button";

export function LoginForm() {
  const [state, formAction] = useFormState<AuthState, FormData>(
    loginAction,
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
          autoComplete="current-password"
          required
          className="input"
          placeholder="••••••••"
        />
      </div>
      <SubmitButton pendingText="Entrando...">Entrar</SubmitButton>
    </form>
  );
}
