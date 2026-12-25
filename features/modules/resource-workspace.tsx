"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, LoaderCircle, RefreshCw } from "lucide-react";
import { DataGrid, type DataRecord } from "@/components/data-grid";
import { CarLoadEditor } from "./car-load-editor";
import { RecordEditor } from "./record-editor";
import {
  deleteResource,
  linkEmployeeAccount,
  loadResourceEditorFields,
  loadResourcePage,
  permissionForWorkflow,
  runCarWorkflow,
  saveResource,
  setHolidayStatus,
} from "./repository";
import {
  getResourceTitle,
  moduleResources,
  resources,
  type ResourceId,
} from "./resources";
import type { ModuleId } from "@/lib/navigation";
import type { EditorField } from "./record-editor";

export function ResourceWorkspace({
  moduleId,
  permissions,
}: {
  moduleId: ModuleId;
  permissions: string[];
}) {
  const permissionSet = useMemo(() => new Set(permissions), [permissions]);
  const accessibleResources = useMemo(
    () => {
      const availableResources = moduleResources[moduleId] ?? [];
      return availableResources.filter((resourceId) =>
        moduleId === "reports"
          ? permissionSet.has("reports.view") &&
            permissionSet.has(resources[resourceId].viewPermission) &&
            (resourceId !== "salary_details" || permissionSet.has("salaries.view"))
          : permissionSet.has(resources[resourceId].viewPermission),
      );
    },
    [moduleId, permissionSet],
  );
  const [activeResource, setActiveResource] = useState<ResourceId | "">(
    accessibleResources[0] ?? "",
  );

  useEffect(() => {
    if (!accessibleResources.some((resourceId) => resourceId === activeResource)) {
      setActiveResource(accessibleResources[0] ?? "");
    }
  }, [activeResource, accessibleResources]);

  if (!accessibleResources.length) {
    return (
      <section className="rounded-2xl border border-dashed border-[#d9cfc4] bg-white/70 p-6 text-center dark:border-white/15 dark:bg-white/[0.02]">
        <AlertTriangle className="mx-auto mb-3 text-[#C47A25]" size={22} />
        <h2 className="text-sm font-extrabold">لا توجد صلاحية عرض لهذه الوحدة</h2>
        <p className="mx-auto mt-2 max-w-lg text-[10px] leading-5 text-[#95877b]">
          لم تُرسل أي استعلام لبيانات الوحدة. اطلب من مسؤول النظام مراجعة
          صلاحياتك.
        </p>
      </section>
    );
  }

  const active = activeResource || accessibleResources[0];

  return (
    <section className="space-y-4">
      <div className="flex gap-2 overflow-x-auto" role="tablist" aria-label="جداول الوحدة">
        {accessibleResources.map((resourceId) => (
          <button
            key={resourceId}
            type="button"
            role="tab"
            aria-selected={active === resourceId}
            onClick={() => setActiveResource(resourceId)}
            className={`min-w-max rounded-xl px-4 py-2.5 text-[10px] font-bold transition ${
              active === resourceId
                ? "bg-[#5A3A22] text-white"
                : "border border-[#e9e3dc] bg-white text-[#766b61] hover:bg-[#f7f4f0] dark:border-white/10 dark:bg-[#201d19] dark:text-[#c4b9ae]"
            }`}
          >
            {getResourceTitle(resourceId, moduleId)}
          </button>
        ))}
      </div>
      <ResourceTable
        key={`${active}:${moduleId}`}
        resourceId={active}
        moduleId={moduleId}
        permissions={permissions}
      />
    </section>
  );
}

function ResourceTable({
  resourceId,
  moduleId,
  permissions,
}: {
  resourceId: ResourceId;
  moduleId: ModuleId;
  permissions: string[];
}) {
  const resource = resources[resourceId];
  const [rows, setRows] = useState<DataRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sortColumn, setSortColumn] = useState(resource.defaultSort);
  const [sortAscending, setSortAscending] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ row?: DataRecord } | null>(null);
  const [editorFields, setEditorFields] = useState<EditorField[]>([]);
  const [carEditorOpen, setCarEditorOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const pageSize = 25;

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const result = await loadResourcePage({
        resourceId,
        moduleId,
        page,
        pageSize,
        search,
        sortColumn,
        sortAscending,
      });
      setRows(result.rows);
      setTotal(result.total);
    } catch (cause) {
      setRows([]);
      setTotal(0);
      setError(cause instanceof Error ? cause.message : "تعذر تحميل السجلات.");
    } finally {
      setLoading(false);
    }
  }, [moduleId, page, pageSize, resourceId, search, sortAscending, sortColumn]);

  useEffect(() => {
    const debounce = window.setTimeout(() => void load(), 220);
    return () => window.clearTimeout(debounce);
  }, [load, revision]);

  const permissionSet = useMemo(() => new Set(permissions), [permissions]);
  const canCreate = Boolean(
    resource.createPermission &&
      permissionSet.has(resource.createPermission) &&
      (resource.fields || resourceId === "car"),
  );
  const canEdit = Boolean(
    resource.editPermission && permissionSet.has(resource.editPermission) && resource.fields,
  );
  const canDelete = Boolean(
    resource.deletePermission && permissionSet.has(resource.deletePermission),
  );
  const exportPermission =
    resource.exportPermission ?? (moduleId === "reports" ? "reports.export" : undefined);
  const canExport = Boolean(exportPermission && permissionSet.has(exportPermission));

  async function openEditor(row?: DataRecord) {
    setError("");
    try {
      const fields = await loadResourceEditorFields(resourceId);
      setEditorFields(fields);
      setEditor(row ? { row } : {});
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحميل قوائم الاختيار.");
    }
  }

  function exportPage() {
    const header = resource.columns.map((column) => column.label);
    const lines = rows.map((row) =>
      resource.columns.map((column) => row[column.key]),
    );
    const content = [header, ...lines]
      .map((line) => line.map(csvCell).join(","))
      .join("\r\n");
    const blob = new Blob(["\uFEFF", content], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${resourceId}-page-${page}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function remove(row: DataRecord) {
    if (!window.confirm(`تأكيد حذف السجل ${String(row.id)}؟`)) return;
    try {
      await deleteResource(resourceId, row.id);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حذف السجل.");
    }
  }

  async function actOnCar(
    action:
      | "move-to-storage"
      | "move-to-waiting"
      | "return-to-cars"
      | "waiting-to-storage"
      | "delete-waiting",
    row: DataRecord,
  ) {
    const neededPermission = permissionForWorkflow(action);
    if (!permissionSet.has(neededPermission)) {
      setError("لا تملك صلاحية تنفيذ هذا الإجراء.");
      return;
    }
    if (!window.confirm("تأكيد تنفيذ الإجراء؟")) return;
    try {
      await runCarWorkflow(action, Number(row.id));
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تنفيذ الإجراء.");
    }
  }

  async function linkEmployee(row: DataRecord) {
    const email = window.prompt("البريد الإلكتروني لحساب Auth الجديد:");
    if (email === null) return;
    if (!window.confirm("سيُربط الحساب بهذا الموظف فقط إذا لم يكن مرتبطًا بحساب آخر. متابعة؟")) {
      return;
    }
    try {
      await linkEmployeeAccount(Number(row.id), email);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر ربط حساب الموظف.");
    }
  }

  async function approveHoliday(row: DataRecord) {
    const status = window.prompt("أدخل الحالة المعتمدة لهذه الإجازة:");
    if (status === null) return;
    if (!window.confirm("تأكيد تحديث حالة الإجازة؟")) return;
    try {
      await setHolidayStatus(Number(row.id), status);
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث حالة الإجازة.");
    }
  }

  const actions = resourceId === "car"
    ? (row: DataRecord) => (
        <>
          {permissionSet.has("storage.create") && (
            <button type="button" onClick={() => void actOnCar("move-to-storage", row)} className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#39734A] hover:bg-[#edf4ee]">
              نقل للمخزن
            </button>
          )}
          {permissionSet.has("waiting.manage") && (
            <button type="button" onClick={() => void actOnCar("move-to-waiting", row)} className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#C47A25] hover:bg-[#fbf1e5]">
              انتظار
            </button>
          )}
        </>
      )
    : resourceId === "waiting_cars"
      ? (row: DataRecord) => (
          <>
            {permissionSet.has("storage.create") && (
              <button type="button" onClick={() => void actOnCar("waiting-to-storage", row)} className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#39734A] hover:bg-[#edf4ee]">
                نقل للمخزن
              </button>
            )}
            {permissionSet.has("loading.edit") && (
              <button type="button" onClick={() => void actOnCar("return-to-cars", row)} className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#5A3A22] hover:bg-[#f7f4f0]">
                إعادة للسيارات
              </button>
            )}
            {permissionSet.has("waiting.manage") && (
              <button type="button" onClick={() => void actOnCar("delete-waiting", row)} className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#a74b41] hover:bg-red-50">
                حذف
              </button>
            )}
          </>
        )
      : resourceId === "employees" && permissionSet.has("employees.approve")
        ? (row: DataRecord) => (
            <button
              type="button"
              onClick={() => void linkEmployee(row)}
              className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#5A3A22] hover:bg-[#f7f4f0]"
            >
              ربط حساب
            </button>
          )
      : resourceId === "holidays" && resource.approvePermission &&
        permissionSet.has(resource.approvePermission)
        ? (row: DataRecord) => (
            <button
              type="button"
              onClick={() => void approveHoliday(row)}
              className="whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-bold text-[#39734A] hover:bg-[#edf4ee]"
            >
              اعتماد الحالة
            </button>
          )
      : undefined;

  return (
    <>
      <DataGrid
        title={resource.title}
        description={resource.description}
        rows={rows}
        columns={resource.columns}
        total={total}
        page={page}
        pageSize={pageSize}
        search={search}
        sortColumn={sortColumn}
        sortAscending={sortAscending}
        loading={loading}
        error={error}
        canCreate={canCreate}
        canEdit={canEdit}
        canDelete={canDelete}
        exportLabel={moduleId === "reports" ? "تصدير التقرير" : "تصدير الصفحة"}
        onSearch={(value) => {
          setSearch(value);
          setPage(1);
        }}
        onPageChange={setPage}
        onSortChange={(column) => {
          if (sortColumn === column) setSortAscending((value) => !value);
          else {
            setSortColumn(column);
            setSortAscending(true);
          }
        }}
        onCreate={() => {
          if (resourceId === "car") setCarEditorOpen(true);
          else void openEditor();
        }}
        onEdit={(row) => void openEditor(row)}
        onDelete={(row) => void remove(row)}
        onExport={canExport ? exportPage : undefined}
        renderActions={actions}
      />
      {loading && rows.length > 0 && (
        <p className="flex items-center gap-2 text-[9px] text-[#95877b]" role="status">
          <LoaderCircle size={12} className="animate-spin" />
          جارٍ تحديث النتائج...
        </p>
      )}
      <button
        type="button"
        onClick={() => setRevision((value) => value + 1)}
        disabled={loading}
        className="inline-flex items-center gap-1.5 text-[9px] font-bold text-[#8b6242] disabled:opacity-50"
      >
        <RefreshCw size={12} />
        تحديث السجلات
      </button>
      {editor && editorFields.length > 0 && (
        <RecordEditor
          title={`${editor.row ? "تعديل" : "إضافة"} ${resource.title}`}
          fields={editorFields}
          record={editor.row}
          onClose={() => setEditor(null)}
          onSave={async (values) => {
            await saveResource({
              resourceId,
              rowId: editor.row?.id,
              values,
            });
            setRevision((value) => value + 1);
          }}
        />
      )}
      {carEditorOpen && (
        <CarLoadEditor
          onClose={() => setCarEditorOpen(false)}
          onSaved={() => {
            setCarEditorOpen(false);
            setRevision((value) => value + 1);
          }}
        />
      )}
    </>
  );
}

function csvCell(value: unknown) {
  const rawText = value === null || value === undefined ? "" : String(value);
  const text = /^[\s\u0000-\u001f]*[=+\-@]/.test(rawText)
    ? `'${rawText}`
    : rawText;
  return `"${text.replace(/"/g, '""')}"`;
}
