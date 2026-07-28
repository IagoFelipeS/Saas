"use client";

import { useState, useTransition } from "react";
import { getSlotsAction, createBookingAction } from "./actions";
import { formatPrice, formatDuration, WEEKDAY_SHORT } from "@/lib/format";

type ServiceDTO = {
  id: string;
  name: string;
  durationMin: number;
  priceCents: number;
};

function toDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function nextDays(count: number, availableWeekdays: number[]): Date[] {
  const set = new Set(availableWeekdays);
  const out: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  for (let i = 0; i < count * 2 && out.length < count; i++) {
    const d = new Date(cursor);
    d.setDate(cursor.getDate() + i);
    if (set.has(d.getDay())) out.push(d);
  }
  return out;
}

export function BookingWidget({
  businessId,
  services,
  availableWeekdays,
}: {
  businessId: string;
  services: ServiceDTO[];
  availableWeekdays: number[];
}) {
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);
  const [times, setTimes] = useState<string[]>([]);
  const [time, setTime] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{
    startAt: string;
    serviceName: string;
  } | null>(null);
  const [loadingSlots, startSlots] = useTransition();
  const [submitting, startSubmit] = useTransition();

  const days = nextDays(21, availableWeekdays);
  const selectedService = services.find((s) => s.id === serviceId) ?? null;

  function pickService(id: string) {
    setServiceId(id);
    setDate(null);
    setTimes([]);
    setTime(null);
    setError(null);
  }

  function pickDate(d: string) {
    setDate(d);
    setTime(null);
    setError(null);
    if (!serviceId) return;
    startSlots(async () => {
      const res = await getSlotsAction({ businessId, serviceId, date: d });
      setTimes(res.times);
    });
  }

  function onSubmit(formData: FormData) {
    if (!serviceId || !date || !time) return;
    setError(null);
    startSubmit(async () => {
      const res = await createBookingAction({
        businessId,
        serviceId,
        date,
        time,
        customerName: String(formData.get("customerName") ?? ""),
        customerPhone: String(formData.get("customerPhone") ?? ""),
        customerEmail: String(formData.get("customerEmail") ?? ""),
        notes: String(formData.get("notes") ?? ""),
      });
      if (res.ok) {
        setSuccess({ startAt: res.startAt, serviceName: res.serviceName });
      } else {
        setError(res.error);
        // recarrega horários caso tenha havido conflito
        if (serviceId && date) {
          const slots = await getSlotsAction({ businessId, serviceId, date });
          setTimes(slots.times);
          setTime(null);
        }
      }
    });
  }

  if (success) {
    const dt = new Date(success.startAt);
    return (
      <div className="card text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl">
          ✓
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          Agendamento confirmado!
        </h2>
        <p className="mt-2 text-slate-600">
          {success.serviceName} em{" "}
          <strong>
            {dt.toLocaleString("pt-BR", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </strong>
          .
        </p>
        <p className="mt-1 text-sm text-slate-500">
          O estabelecimento entrará em contato para confirmar.
        </p>
        <button
          onClick={() => {
            setSuccess(null);
            setServiceId(null);
            setDate(null);
            setTime(null);
            setTimes([]);
          }}
          className="btn-secondary mt-6"
        >
          Fazer outro agendamento
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Serviço */}
      <div className="card">
        <h2 className="mb-4 text-lg font-semibold text-slate-900">
          1. Escolha o serviço
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {services.map((s) => (
            <button
              key={s.id}
              onClick={() => pickService(s.id)}
              className={`rounded-lg border p-4 text-left transition ${
                serviceId === s.id
                  ? "border-brand-500 bg-brand-50"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <p className="font-medium text-slate-900">{s.name}</p>
              <p className="mt-1 text-sm text-slate-500">
                {formatDuration(s.durationMin)} · {formatPrice(s.priceCents)}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Data */}
      {selectedService && (
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            2. Escolha o dia
          </h2>
          {days.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhum dia de atendimento configurado.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {days.map((d) => {
                const ds = toDateStr(d);
                const active = date === ds;
                return (
                  <button
                    key={ds}
                    onClick={() => pickDate(ds)}
                    className={`flex flex-col items-center rounded-lg border px-3 py-2 text-sm transition ${
                      active
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className="text-xs text-slate-500">
                      {WEEKDAY_SHORT[d.getDay()]}
                    </span>
                    <span className="font-medium">{d.getDate()}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Horário */}
      {selectedService && date && (
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            3. Escolha o horário
          </h2>
          {loadingSlots ? (
            <p className="text-sm text-slate-500">Carregando horários...</p>
          ) : times.length === 0 ? (
            <p className="text-sm text-slate-500">
              Nenhum horário disponível neste dia. Tente outro.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {times.map((t) => (
                <button
                  key={t}
                  onClick={() => setTime(t)}
                  className={`rounded-lg border px-4 py-2 text-sm transition ${
                    time === t
                      ? "border-brand-500 bg-brand-50 text-brand-700"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. Dados */}
      {selectedService && date && time && (
        <div className="card">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            4. Seus dados
          </h2>
          {error && (
            <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
          <form action={onSubmit} className="space-y-4">
            <div>
              <label className="label" htmlFor="customerName">
                Nome completo
              </label>
              <input
                id="customerName"
                name="customerName"
                required
                className="input"
                placeholder="Seu nome"
              />
            </div>
            <div>
              <label className="label" htmlFor="customerPhone">
                Telefone / WhatsApp
              </label>
              <input
                id="customerPhone"
                name="customerPhone"
                required
                className="input"
                placeholder="(11) 99999-9999"
              />
            </div>
            <div>
              <label className="label" htmlFor="customerEmail">
                E-mail (opcional)
              </label>
              <input
                id="customerEmail"
                name="customerEmail"
                type="email"
                className="input"
                placeholder="voce@exemplo.com"
              />
            </div>
            <div>
              <label className="label" htmlFor="notes">
                Observações (opcional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={2}
                className="input"
                placeholder="Alguma observação para o atendimento?"
              />
            </div>
            <button
              type="submit"
              className="btn-primary w-full"
              disabled={submitting}
            >
              {submitting
                ? "Confirmando..."
                : `Confirmar agendamento às ${time}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
