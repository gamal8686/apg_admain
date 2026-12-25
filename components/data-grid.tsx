"use client";

import type { ReactNode } from "react";
import { Download, Pencil, Plus, Search, Trash2 } from "lucide-react";

export type DataRecord = Record<string, unknown> & { id: number | string };

export type DataGridColumn = {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: unknown, row: DataRecord) => ReactNode;
};

export type DataGridProps = {
  title: string;
  description?: string;
  rows: DataRecord[];
  columns: DataGridColumn[];
  total: number;
  page: number;
  pageSize: number;
  search: string;
  sortColumn?: string;
  sortAscending?: boolean;
  loading?: boolean;
  error?: string;
  canCreate?: boolean;
  canEdit?: boolean;
  canDelete?: boolean;
  renderActions?: (row: DataRecord) => ReactNode;
  exportLabel?: string;
  onSearch: (value: string) => void;
  onPageChange: (page: number) => void;
  onSortChange?: (column: string) => void;
  onCreate?: () => void;
  onEdit?: (row: DataRecord) => void;
  onDelete?: (row: DataRecord) => void;
  onExport?: () => void;
};

export function DataGrid({
  title,
  description,
  rows,
  columns,
  total,
  page,
  pageSize,
  search,
  sortColumn,
  sortAscending = true,
  loading = false,
  error,
  canCreate = false,
  canEdit = false,
  canDelete = false,
  renderActions,
  exportLabel = "تصدير الصفحة",
  onSearch,
  onPageChange,
  onSortChange,
  onCreate,
  onEdit,
  onDelete,
  onExport,
}: DataGridProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(page * pageSize, total);

  return (
    <section className="overflow-hidden rounded-2xl border border-[#ebe5de] bg-white dark:border-white/10 dark:bg-[#201d19]">
      <div className="flex flex-col justify-between gap-3 border-b border-[#f0ece7] p-4 dark:border-white/10 sm:flex-row sm:items-center sm:p-5">
        <div>
          <h2 className="text-sm font-extrabold">{title}</h2>
          {description && (
            <p className="mt-1 text-[10px] leading-5 text-[#95877b]">
              {description}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {onExport && (
            <button
              type="button"
              onClick={onExport}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#e9e3dc] px-3 text-[10px] font-bold text-[#5A3A22] hover:bg-[#f7f4f0] dark:border-white/10 dark:text-[#e6c48e] dark:hover:bg-white/[0.06]"
            >
              <Download size={13} />
              {exportLabel}
            </button>
          )}
          {canCreate && onCreate && (
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#5A3A22] px-3 text-[10px] font-bold text-white hover:bg-[#704a2c]"
            >
              <Plus size={14} />
              إضافة جديد
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex h-10 w-full max-w-md items-center gap-2 rounded-xl border border-[#e9e3dc] px-3 text-[#9b8d80] dark:border-white/10">
          <Search size={14} className="shrink-0" />
          <span className="sr-only">بحث في {title}</span>
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="ابحث في السجلات..."
            className="w-full bg-transparent text-[10px] text-[#302820] outline-none placeholder:text-[#aa9f95] dark:text-[#f4efe8]"
          />
        </label>
        <p className="text-[9px] text-[#95877b]" aria-live="polite">
          {loading ? "جارٍ تحميل البيانات..." : `${total.toLocaleString("ar-EG")} سجل`}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mx-4 mb-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[10px] leading-5 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          تعذر تنفيذ العملية: {error}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-right">
          <thead>
            <tr className="border-y border-[#f0ece7] bg-[#faf8f5] text-[9px] text-[#8e8277] dark:border-white/10 dark:bg-white/[0.035] dark:text-[#c4b9ae]">
              {columns.map((column) => (
                <th key={column.key} className="whitespace-nowrap px-3 py-3 font-bold">
                  {column.sortable && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => onSortChange(column.key)}
                      className="inline-flex items-center gap-1 hover:text-[#5A3A22] dark:hover:text-[#e6c48e]"
                    >
                      {column.label}
                      {sortColumn === column.key && (
                        <span aria-hidden="true">{sortAscending ? "↑" : "↓"}</span>
                      )}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
              {(canEdit || canDelete || renderActions) && (
                <th className="px-3 py-3 font-bold">إجراءات</th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={String(row.id)}
                className="border-b border-[#f5f1ed] last:border-0 dark:border-white/[0.06]"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className="max-w-[300px] px-3 py-3 text-[10px] text-[#5b5047] dark:text-[#e7ded4]"
                  >
                    <span className="block truncate">
                      {column.render
                        ? column.render(row[column.key], row)
                        : formatCell(row[column.key])}
                    </span>
                  </td>
                ))}
                {(canEdit || canDelete || renderActions) && (
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-1">
                      {renderActions?.(row)}
                      {canEdit && onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(row)}
                          aria-label={`تعديل السجل ${String(row.id)}`}
                          className="rounded-lg p-2 text-[#5A3A22] hover:bg-[#f7f4f0] dark:text-[#e6c48e] dark:hover:bg-white/[0.06]"
                        >
                          <Pencil size={14} />
                        </button>
                      )}
                      {canDelete && onDelete && (
                        <button
                          type="button"
                          onClick={() => onDelete(row)}
                          aria-label={`حذف السجل ${String(row.id)}`}
                          className="rounded-lg p-2 text-[#a74b41] hover:bg-red-50 dark:hover:bg-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (canEdit || canDelete || renderActions ? 1 : 0)}
                  className="px-4 py-14 text-center text-[10px] text-[#95877b]"
                >
                  {error ? "تعذر تحميل السجلات." : "لا توجد سجلات مطابقة."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#f0ece7] px-4 py-3 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[9px] text-[#95877b]">
          عرض {firstRow.toLocaleString("ar-EG")}–{lastRow.toLocaleString("ar-EG")} من{" "}
          {total.toLocaleString("ar-EG")}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => onPageChange(page - 1)}
            className="rounded-lg border border-[#e9e3dc] px-3 py-1.5 text-[9px] font-bold disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10"
          >
            السابق
          </button>
          <span className="min-w-14 text-center text-[9px] text-[#82766b]">
            {page.toLocaleString("ar-EG")} / {pageCount.toLocaleString("ar-EG")}
          </span>
          <button
            type="button"
            disabled={page >= pageCount || loading}
            onClick={() => onPageChange(page + 1)}
            className="rounded-lg border border-[#e9e3dc] px-3 py-1.5 text-[9px] font-bold disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10"
          >
            التالي
          </button>
        </div>
      </div>
    </section>
  );
}

function formatCell(value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "boolean") return value ? "نعم" : "لا";
  if (typeof value === "number") return value.toLocaleString("ar-EG");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
