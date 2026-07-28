import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "demo@agendaja.com";
  const passwordHash = await bcrypt.hash("demo1234", 10);

  // Limpa dados anteriores do demo
  const existing = await prisma.user.findUnique({
    where: { email },
    include: { business: true },
  });
  if (existing?.business) {
    await prisma.business.delete({ where: { id: existing.business.id } });
  }

  const user = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, name: "Maria (Demo)" },
    create: { email, passwordHash, name: "Maria (Demo)" },
  });

  const business = await prisma.business.create({
    data: {
      name: "Barbearia do João",
      slug: "barbearia-do-joao",
      description:
        "Cortes, barba e cuidados masculinos. Ambiente descontraído no centro da cidade.",
      phone: "(11) 98888-7777",
      ownerId: user.id,
      workingHours: {
        create: [1, 2, 3, 4, 5, 6].map((weekday) => ({
          weekday,
          startMinute: weekday === 6 ? 8 * 60 : 9 * 60,
          endMinute: weekday === 6 ? 14 * 60 : 19 * 60,
        })),
      },
      services: {
        create: [
          { name: "Corte de cabelo", durationMin: 30, priceCents: 4000 },
          { name: "Barba", durationMin: 20, priceCents: 3000 },
          { name: "Corte + Barba", durationMin: 50, priceCents: 6500 },
          { name: "Pézinho / acabamento", durationMin: 15, priceCents: 2000 },
        ],
      },
    },
    include: { services: true },
  });

  // Um agendamento de exemplo amanhã às 10h
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);
  const end = new Date(tomorrow);
  end.setMinutes(end.getMinutes() + business.services[0].durationMin);

  await prisma.appointment.create({
    data: {
      businessId: business.id,
      serviceId: business.services[0].id,
      customerName: "Carlos Souza",
      customerPhone: "(11) 97777-6666",
      startAt: tomorrow,
      endAt: end,
      status: "CONFIRMED",
    },
  });

  console.log("✅ Seed concluído!");
  console.log("   Login demo:  demo@agendaja.com / demo1234");
  console.log("   Página pública: /barbearia-do-joao");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
