"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Plus, Trash2, X } from "lucide-react";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";
import type { Tables } from "@/types/database.types";
import { createCarLoad, type CarLoadItemInput } from "./repository";

type Product = Pick<
  Tables<"glass_products">,
  "id" | "name" | "bottles_per_pallet" | "bottle_balance"
>;

type ItemDraft = {
  key: number;
  productId: string;
  palletCount: string;
  looseBottles: string;
  qualityMl: string;
};

export function CarLoadEditor({
  onClose,
  onSaved,
}: {
  onClose: () => void;
  onSaved: () => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([emptyItem(0)]);
  const [nextKey, setNextKey] = useState(1);

  useEffect(() => {
    let active = true;
    async function loadProducts() {
      try {
        const { data, error: queryError } = await getSupabaseBrowserClient()
          .from("glass_products")
          .select("id,name,bottles_per_pallet,bottle_balance")
          .order("name");
        if (queryError) throw queryError;
        if (active) setProducts(data ?? []);
      } catch (cause) {
        if (active) {
          setError(cause instanceof Error ? cause.message : "تعذر تحميل المنتجات.");
        }
      } finally {
        if (active) setLoadingProducts(false);
      }
    }
    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  function updateItem(key: number, patch: Partial<ItemDraft>) {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, ...patch } : item)),
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const parsedOrderNumber = Number(orderNumber);
    if (!Number.isSafeInteger(parsedOrderNumber) || parsedOrderNumber <= 0) {
      setError("رقم الشحنة يجب أن يكون عددًا صحيحًا موجبًا.");
      return;
    }

    const entries: CarLoadItemInput[] = [];
    for (const item of items) {
      const palletCount = Number(item.palletCount);
      const looseBottles = Number(item.looseBottles);
      const qualityMl = Number(item.qualityMl);
      if (
        !item.productId ||
        !Number.isFinite(palletCount) ||
        palletCount < 0 ||
        !Number.isInteger(looseBottles) ||
        looseBottles < 0 ||
        !Number.isFinite(qualityMl) ||
        qualityMl <= 0 ||
        (palletCount === 0 && looseBottles === 0)
      ) {
        setError("أكمل بيانات كل صنف بكمية وسعة صالحتين.");
        return;
      }
      entries.push({
        productId: item.productId,
        palletCount,
        looseBottles,
        qualityMl,
      });
    }

    setSaving(true);
    try {
      await createCarLoad({
        orderNumber: parsedOrderNumber,
        companyName,
        address,
        notes,
        items: entries,
      });
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر إنشاء التحميل.");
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
        onSubmit={(event) => void submit(event)}
        role="dialog"
        aria-modal="true"
        aria-labelledby="car-load-editor-title"
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#ebe5de] bg-white p-5 shadow-2xl dark:border-white/10 dark:bg-[#201d19] sm:p-6"
      >
        <header className="mb-5 flex items-start justify-between gap-3">
          <div>
            <h2 id="car-load-editor-title" className="text-sm font-extrabold">
              إنشاء تحميل سيارة
            </h2>
            <p className="mt-1 text-[10px] leading-5 text-[#95877b]">
              يُنفّذ الخصم والحفظ عبر دالة Supabase الحالية وبنفس حسابات تطبيق Flutter.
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
        </header>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="رقم الشحنة" required>
            <input
              required
              type="number"
              min={1}
              step={1}
              value={orderNumber}
              onChange={(event) => setOrderNumber(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="الشركة" required>
            <input
              required
              maxLength={200}
              value={companyName}
              onChange={(event) => setCompanyName(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="العنوان">
            <input
              maxLength={1000}
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="ملاحظات">
            <input
              maxLength={2000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className={inputClass}
            />
          </Field>
        </div>

        <div className="mt-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-xs font-extrabold">الأصناف</h3>
            <button
              type="button"
              onClick={() => {
                setItems((current) => [...current, emptyItem(nextKey)]);
                setNextKey((value) => value + 1);
              }}
              disabled={loadingProducts || saving || !products.length}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e9e3dc] px-3 py-2 text-[9px] font-bold text-[#5A3A22] disabled:opacity-50 dark:border-white/10 dark:text-[#e6c48e]"
            >
              <Plus size={12} /> إضافة صنف
            </button>
          </div>

          {loadingProducts ? (
            <p className="flex items-center gap-2 py-5 text-[10px] text-[#95877b]" role="status">
              <LoaderCircle size={13} className="animate-spin" /> جارٍ تحميل المنتجات...
            </p>
          ) : !products.length ? (
            <p className="rounded-xl bg-[#faf8f5] p-4 text-[10px] text-[#95877b] dark:bg-white/[0.035]">
              لا توجد منتجات متاحة أو لا تسمح الصلاحيات بقراءتها.
            </p>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="grid gap-2 rounded-xl border border-[#f0ece7] p-3 dark:border-white/[0.08] sm:grid-cols-[minmax(180px,2fr)_1fr_1fr_1fr_auto]"
                >
                  <Field label="المنتج" required>
                    <select
                      required
                      value={item.productId}
                      onChange={(event) =>
                        updateItem(item.key, { productId: event.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">اختر المنتج...</option>
                      {products.map((product) => (
                        <option
                          key={product.id}
                          value={product.id}
                          disabled={items.some(
                            (other) =>
                              other.key !== item.key &&
                              other.productId === product.id,
                          )}
                        >
                          {product.name} · {product.bottles_per_pallet} زجاجة/بالتة
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field label="الطبالي" required>
                    <input
                      required
                      type="number"
                      min={0}
                      step="any"
                      value={item.palletCount}
                      onChange={(event) =>
                        updateItem(item.key, { palletCount: event.target.value })
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="زجاجات مفردة" required>
                    <input
                      required
                      type="number"
                      min={0}
                      step={1}
                      value={item.looseBottles}
                      onChange={(event) =>
                        updateItem(item.key, { looseBottles: event.target.value })
                      }
                      className={inputClass}
                    />
                  </Field>
                  <Field label="السعة / مل" required>
                    <input
                      required
                      type="number"
                      min={0.01}
                      step="any"
                      value={item.qualityMl}
                      onChange={(event) =>
                        updateItem(item.key, { qualityMl: event.target.value })
                      }
                      className={inputClass}
                    />
                  </Field>
                  <button
                    type="button"
                    onClick={() =>
                      setItems((current) =>
                        current.filter((entry) => entry.key !== item.key),
                      )
                    }
                    disabled={saving || items.length === 1}
                    aria-label="حذف الصنف"
                    className="mt-5 rounded-lg p-2 text-red-700 disabled:opacity-30 dark:text-red-300"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p
            className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[10px] leading-5 text-red-800 dark:bg-red-500/10 dark:text-red-200"
            role="alert"
          >
            {error}
          </p>
        )}

        <footer className="mt-5 flex justify-end gap-2">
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
            disabled={saving || loadingProducts || !products.length}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5A3A22] px-4 py-2 text-[10px] font-bold text-white disabled:cursor-wait disabled:opacity-50"
          >
            {saving && <LoaderCircle size={13} className="animate-spin" />}
            {saving ? "جارٍ حفظ التحميل..." : "حفظ التحميل"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function emptyItem(key: number): ItemDraft {
  return {
    key,
    productId: "",
    palletCount: "1",
    looseBottles: "0",
    qualityMl: "",
  };
}

function Field({
  label,
  required = false,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 text-[9px] font-bold">
      {label}
      {required && <span className="mr-1 text-red-600" aria-hidden="true">*</span>}
      {children}
    </label>
  );
}

const inputClass =
  "mt-1.5 h-10 w-full min-w-0 rounded-lg border border-[#e9e3dc] bg-white px-2 text-[10px] outline-none focus:border-[#C49A55] dark:border-white/10 dark:bg-[#201d19]";
