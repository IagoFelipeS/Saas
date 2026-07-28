/**
 * Motor de disponibilidade: calcula os horários livres de um dia
 * a partir do horário de funcionamento e dos agendamentos existentes.
 *
 * Observação (MVP): os horários são calculados no fuso do servidor.
 * Em produção, fixe o fuso do negócio (ex: America/Sao_Paulo) no
 * processo ou use uma lib de timezone para conversões precisas.
 */

export type WorkingBlock = {
  weekday: number;
  startMinute: number;
  endMinute: number;
};

export type BusyInterval = {
  startAt: Date;
  endAt: Date;
};

export type Slot = {
  /** minutos desde a meia-noite do dia */
  minute: number;
  /** "HH:MM" */
  time: string;
  /** Date completo do início do slot */
  startAt: Date;
  available: boolean;
};

/**
 * Constrói um Date a partir de "YYYY-MM-DD" + minutos desde a meia-noite,
 * no fuso local do servidor.
 */
export function dateAtMinute(dateStr: string, minute: number): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  const h = Math.floor(minute / 60);
  const min = minute % 60;
  return new Date(y, m - 1, d, h, min, 0, 0);
}

/** Retorna o dia da semana (0-6) de uma data "YYYY-MM-DD". */
export function weekdayOf(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
}

function overlaps(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Gera a grade de horários de um dia.
 */
export function generateSlots(params: {
  dateStr: string;
  durationMin: number;
  workingBlock: WorkingBlock | null;
  busy: BusyInterval[];
  stepMin?: number;
  now?: Date;
}): Slot[] {
  const {
    dateStr,
    durationMin,
    workingBlock,
    busy,
    stepMin = 15,
    now = new Date(),
  } = params;

  if (!workingBlock || durationMin <= 0) return [];

  const slots: Slot[] = [];

  for (
    let minute = workingBlock.startMinute;
    minute + durationMin <= workingBlock.endMinute;
    minute += stepMin
  ) {
    const startAt = dateAtMinute(dateStr, minute);
    const endAt = dateAtMinute(dateStr, minute + durationMin);

    const isPast = startAt.getTime() <= now.getTime();
    const isBusy = busy.some((b) =>
      overlaps(startAt, endAt, b.startAt, b.endAt)
    );

    slots.push({
      minute,
      time: `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(
        minute % 60
      ).padStart(2, "0")}`,
      startAt,
      available: !isPast && !isBusy,
    });
  }

  return slots;
}
