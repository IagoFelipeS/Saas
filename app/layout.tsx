import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgendaJá — Agendamento online para o seu negócio",
  description:
    "Página de reservas online, controle de horários e agenda em um só lugar. Ideal para salões, barbearias, clínicas e profissionais autônomos.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
