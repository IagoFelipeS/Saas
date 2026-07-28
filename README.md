# AgendaJá 📅

SaaS de **agendamento online** para pequenos negócios (salões, barbearias, clínicas e profissionais autônomos). Cada negócio ganha uma **página pública de reservas** onde os clientes agendam sozinhos, enquanto o dono gerencia serviços, horários e agenda em um painel.

## Funcionalidades (MVP)

- ✅ Cadastro e login do dono do negócio (autenticação por sessão/JWT em cookie)
- ✅ Onboarding do negócio com **link público exclusivo** (`/seu-negocio`)
- ✅ Cadastro de **serviços** (nome, duração, preço)
- ✅ Configuração de **horários de atendimento** por dia da semana
- ✅ **Página pública de reservas** com seleção de serviço → dia → horário → dados
- ✅ Cálculo automático de **horários disponíveis** (respeita duração, expediente e conflitos)
- ✅ Painel de **agendamentos** (confirmar, concluir, cancelar)
- ✅ Dashboard com resumo do dia

## Stack

- **Next.js 14** (App Router, Server Components, Server Actions)
- **TypeScript**
- **Tailwind CSS**
- **Prisma** + **PostgreSQL**
- Autenticação própria com `jose` (JWT) + `bcryptjs`
- Validação com `zod`

## Como rodar localmente

### 1. Pré-requisitos
- Node.js 18+ (recomendado 20/22)
- Docker (para o PostgreSQL) — ou um PostgreSQL próprio

### 2. Instalar dependências
```bash
npm install
```

### 3. Configurar variáveis de ambiente
```bash
cp .env.example .env
```
Edite o `.env` e defina um `AUTH_SECRET` forte:
```bash
# gera um segredo aleatório
openssl rand -base64 32
```

### 4. Subir o banco de dados
```bash
docker compose up -d
```

### 5. Criar as tabelas e popular dados de demonstração
```bash
npm run prisma:push   # cria o schema no banco
npm run db:seed       # (opcional) dados de exemplo
```

### 6. Rodar a aplicação
```bash
npm run dev
```
Acesse http://localhost:3000

### Dados de demonstração (após o seed)
- **Login:** `demo@agendaja.com` / `demo1234`
- **Página pública:** http://localhost:3000/barbearia-do-joao

## Estrutura do projeto

```
app/
  page.tsx              # Landing page
  (auth)/               # Login / cadastro + actions de autenticação
  dashboard/            # Painel protegido (serviços, horários, agendamentos, configurações)
  [slug]/               # Página pública de reservas de cada negócio
lib/
  prisma.ts             # Cliente Prisma
  auth.ts               # Helpers de sessão (requireUser / requireBusiness)
  session.ts            # Criação/leitura do cookie de sessão (JWT)
  availability.ts       # Motor de cálculo de horários disponíveis
  format.ts / slug.ts   # Utilitários
prisma/
  schema.prisma         # Modelo de dados
  seed.ts               # Dados de demonstração
```

## Próximos passos sugeridos

- 💳 **Assinaturas com Stripe** (planos, cobrança recorrente) — monetização do SaaS
- 📧 Notificações por e-mail / WhatsApp (confirmação e lembretes)
- 🌐 Fuso horário por negócio (o MVP usa o fuso do servidor)
- 👥 Múltiplos profissionais / equipe por negócio
- 📆 Bloqueio de datas (feriados, folgas) e intervalos de almoço

## Observação sobre fuso horário

Neste MVP, os cálculos de horário usam o fuso do servidor. Em produção, fixe o
fuso (ex: `TZ=America/Sao_Paulo`) ou implemente conversão por negócio.
