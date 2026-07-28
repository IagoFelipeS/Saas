import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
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
            Entrar na sua conta
          </h1>
        </div>
        <div className="card">
          <LoginForm />
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">
          Ainda não tem conta?{" "}
          <Link href="/signup" className="font-medium text-brand-700">
            Criar conta grátis
          </Link>
        </p>
      </div>
    </main>
  );
}
