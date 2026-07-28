import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SignupForm } from "./signup-form";

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-xl font-bold text-brand-700">
            AgendaJá
          </Link>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Criar sua conta
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Comece grátis e receba agendamentos hoje mesmo.
          </p>
        </div>
        <div className="card">
          <SignupForm />
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">
          Já tem conta?{" "}
          <Link href="/login" className="font-medium text-brand-700">
            Entrar
          </Link>
        </p>
      </div>
    </main>
  );
}
