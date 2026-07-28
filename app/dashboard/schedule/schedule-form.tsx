"use client";

import { useFormState } from "react-dom";
import { saveScheduleAction, type ScheduleState } from "./actions";
import { SubmitButton } from "@/components/submit-button";
import { WEEKDAY_LABELS, minutesToTime } from "@/lib/format";

export type WorkingHourInput = {
  weekday: number;
  startMinute: number;
  endMinute: number;
};

export function ScheduleForm({
  initial,
}: {
  initial: WorkingHourInput[];
}) {
  const [state, formAction] = useFormState<ScheduleState, FormData>(
    saveScheduleAction,
    undefined
  );

  const byWeekday = new Map(initial.map((h) => [h.weekday, h]));

  // Ordem: segunda a domingo (mais natural para negócios)
  const order = [1, 2, 3, 4, 5, 6, 0];

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          {state.success}
        </p>
      )}

      <div className="space-y-3">
        {order.map((weekday) => {
          const hour = byWeekday.get(weekday);
          const enabled = !!hour;
          return (
            <div
              key={weekday}
              className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-4 py-3"
            >
              <label className="flex w-40 items-center gap-2">
                <input
                  type="checkbox"
                  name={`enabled-${weekday}`}
                  defaultChecked={enabled}
                  className="h-4 w-4 rounded border-slate-300 text-brand-600"
                />
                <span className="text-sm font-medium text-slate-700">
                  {WEEKDAY_LABELS[weekday]}
                </span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="time"
                  name={`start-${weekday}`}
                  defaultValue={minutesToTime(hour?.startMinute ?? 9 * 60)}
                  className="input w-32"
                />
                <span className="text-slate-400">até</span>
                <input
                  type="time"
                  name={`end-${weekday}`}
                  defaultValue={minutesToTime(hour?.endMinute ?? 18 * 60)}
                  className="input w-32"
                />
              </div>
            </div>
          );
        })}
      </div>

      <SubmitButton className="btn-primary" pendingText="Salvando...">
        Salvar horários
      </SubmitButton>
    </form>
  );
}
