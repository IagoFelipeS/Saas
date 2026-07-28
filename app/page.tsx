import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-slate-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <span className="text-lg font-bold text-brand-700">AgendaJá</span>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="btn-secondary">
              Entrar
            </Link>
            <Link href="/signup" className="btn-primary">
              Criar conta grátis
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">
          Agenda online sem complicação
        </span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Seus clientes agendam sozinhos, você foca no atendimento.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Crie sua página de reservas em minutos. Ideal para salões,
          barbearias, clínicas e profissionais autônomos que querem parar de
          perder tempo (e clientes) marcando horário no WhatsApp.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link href="/signup" className="btn-primary px-6 py-3 text-base">
            Começar agora
          </Link>
          <Link href="/login" className="btn-secondary px-6 py-3 text-base">
            Já tenho conta
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto grid max-w-6xl gap-8 px-6 py-16 sm:grid-cols-3">
          {[
            {
              title: "Página de reservas própria",
              desc: "Um link exclusivo (agendaja.com/seu-negocio) para compartilhar com seus clientes.",
            },
            {
              title: "Agenda sempre organizada",
              desc: "Veja todos os agendamentos, confirme, cancele e evite conflitos de horário.",
            },
            {
              title: "Serviços e horários flexíveis",
              desc: "Cadastre seus serviços com duração e preço e defina seus horários de atendimento.",
            },
          ].map((f) => (
            <div key={f.title} className="card">
              <h3 className="text-lg font-semibold text-slate-900">
                {f.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-slate-900">
          Pronto para lotar sua agenda?
        </h2>
        <p className="mt-4 text-slate-600">
          Crie sua conta gratuita e comece a receber agendamentos hoje.
        </p>
        <Link
          href="/signup"
          className="btn-primary mt-8 inline-flex px-6 py-3 text-base"
        >
          Criar conta grátis
        </Link>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} AgendaJá. Feito para pequenos negócios.
      </footer>
    </main>
  );
}
