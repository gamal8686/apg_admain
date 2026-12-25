"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, X } from "lucide-react";
import type { DataRecord } from "@/components/data-grid";

export type EditorField = {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "datetime-local" | "select" | "textarea";
  valueType?: "number";
  required?: boolean;
  min?: number;
  maxLength?: number;
  options?: { label: string; value: string }[];
};

export function RecordEditor({
  title,
  fields,
  record,
  onClose,
  onSave,
}: {
  title: string;
  fields: EditorField[];
  record?: DataRecord;
  onClose: () => void;
  onSave: (values: Record<string, string | number | null>) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setValues(
      Object.fromEntries(
        fields.map((field) => {
          const value = record?.[field.name];
          if (field.type === "datetime-local" && value) {
            const date = new Date(String(value));
            return [field.name, Number.isNaN(date.getTime()) ? "" : toLocalDateTime(date)];
          }
          return [
            field.name,
            value === null || value === undefined ? "" : String(value),
          ];
        }),
      ),
    );
  }, [fields, record]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload: Record<string, string | number | null> = {};
    for (const field of fields) {
      const value = values[field.name]?.trim() ?? "";
      if (field.required && !value) {
        setError(`الحقل «${field.label}» مطلوب.`);
        return;
      }
      if (field.maxLength && value.length > field.maxLength) {
        setError(`الحقل «${field.label}» يتجاوز الحد المسموح.`);
        return;
      }
      if (field.type === "number") {
        if (!value) {
          payload[field.name] = null;
          continue;
        }
        const number = Number(value);
        if (!Number.isFinite(number) || (field.min !== undefined && number < field.min)) {
          setError(`أدخل قيمة رقمية صحيحة في «${field.label}».`);
          return;
        }
        payload[field.name] = number;
      } else if (field.type === "select" && field.valueType === "number") {
        if (!value) {
          payload[field.name] = null;
          continue;
        }
        const number = Number(value);
        if (!Number.isFinite(number) || (field.min !== undefined && number < field.min)) {
          setError(`أدخل اختيارًا صحيحًا في «${field.label}».`);
          return;
        }
        payload[field.name] = number;
      } else if (field.type === "datetime-local" && value) {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) {
          setError(`أدخل تاريخًا صحيحًا في «${field.label}».`);
          return;
        }
        payload[field.name] = date.toISOString();
      } else {
        payload[field.name] = value || null;
      }
    }

    setSaving(true);
    try {
      await onSave(payload);
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "تعذر حفظ السجل.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !saving) onClose();
      }}
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-editor-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#ebe5de] bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#201d19] sm:p-6"
      >
        <div className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="record-editor-title" className="text-sm font-extrabold">
              {title}
            </h2>
            <p className="mt-1 text-[10px] text-[#95877b]">
              يتم التحقق من القيم والصلاحيات في قاعدة البيانات عند الحفظ.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="إغلاق النموذج"
            className="rounded-lg p-1.5 text-[#8e8277] hover:bg-[#f7f4f0] disabled:opacity-40 dark:hover:bg-white/[0.06]"
          >
            <X size={17} />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map((field) => (
            <label
              key={field.name}
              className={`block text-[10px] font-bold ${
                field.type === "textarea" ? "sm:col-span-2" : ""
              }`}
            >
              {field.label}
              {field.type === "select" ? (
                <select
                  required={field.required}
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [field.name]: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#e9e3dc] bg-white px-3 text-[10px] outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-[#201d19]"
                >
                  <option value="">اختر...</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" ? (
                <textarea
                  required={field.required}
                  maxLength={field.maxLength}
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [field.name]: event.target.value,
                    }))
                  }
                  rows={3}
                  className="mt-1.5 w-full resize-y rounded-xl border border-[#e9e3dc] bg-white px-3 py-2 text-[10px] outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-white/[0.03]"
                />
              ) : (
                <input
                  required={field.required}
                  type={field.type}
                  min={field.type === "number" ? field.min : undefined}
                  maxLength={field.maxLength}
                  value={values[field.name] ?? ""}
                  onChange={(event) =>
                    setValues((current) => ({
                      ...current,
                      [field.name]: event.target.value,
                    }))
                  }
                  className="mt-1.5 h-10 w-full rounded-xl border border-[#e9e3dc] bg-white px-3 text-[10px] outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-white/[0.03]"
                />
              )}
            </label>
          ))}
        </div>

        {error && (
          <p
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[10px] leading-5 text-red-800 dark:bg-red-500/10 dark:text-red-200"
            role="alert"
          >
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-xl border border-[#e9e3dc] px-4 py-2 text-[10px] font-bold text-[#766b61] disabled:opacity-40 dark:border-white/10 dark:text-[#c4b9ae]"
          >
            إلغاء
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5A3A22] px-4 py-2 text-[10px] font-bold text-white disabled:cursor-wait disabled:opacity-50"
          >
            {saving && <LoaderCircle size={13} className="animate-spin" />}
            {saving ? "جارٍ الحفظ..." : "حفظ"}
          </button>
        </div>
      </form>
    </div>
  );
}

function toLocalDateTime(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}
