"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { AlertTriangle, LoaderCircle, Plus, RefreshCw, Trash2 } from "lucide-react";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";
import { useCurrentAccess } from "@/features/auth/use-current-access";
import type { Tables } from "@/types/database.types";

type Role = Tables<"admin_positions">;
type Permission = Tables<"web_permission_catalog">;
type Assignment = Tables<"employee_positions">;
type RolePermission = Tables<"admin_position_permissions">;
type AssignmentStatus = Tables<"web_employee_position_status">;
type Employee = Pick<
  Tables<"employees">,
  "id" | "name" | "employee_number" | "department_id" | "status"
>;
type AuditEvent = Tables<"web_admin_audit_log">;
type PermissionSnapshot = {
  roles: Role[];
  catalog: Permission[];
  rolePermissions: RolePermission[];
  assignments: Assignment[];
  assignmentStatuses: AssignmentStatus[];
  employees: Employee[];
  events: AuditEvent[];
};

export default function PermissionCenter() {
  const accessState = useCurrentAccess();
  const [snapshot, setSnapshot] = useState<PermissionSnapshot | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPermissionCode, setNewPermissionCode] = useState("");
  const [newPermissionLabel, setNewPermissionLabel] = useState("");
  const [newPermissionModule, setNewPermissionModule] = useState("");
  const [newPermissionAction, setNewPermissionAction] = useState("view");
  const [tab, setTab] = useState<"roles" | "assignments" | "audit">("roles");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [revision, setRevision] = useState(0);

  const load = useCallback(async () => {
    if (accessState.status !== "ready") return;
    const { access } = accessState;
    const canManagePositions =
      access.isSystemAdmin || access.permissions.includes("permissions.positions");
    const canManageAssignments =
      access.isSystemAdmin || access.permissions.includes("permissions.assignments");
    const canReadAudit =
      access.isSystemAdmin || access.permissions.includes("permissions.audit");
    if (!canManagePositions && !canManageAssignments && !canReadAudit) {
      setError("لا تملك صلاحية إدارة المناصب أو التعيينات أو مراجعة سجل العمليات.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const shouldLoadRoles = canManagePositions || canManageAssignments;
      const shouldLoadAssignments = canManagePositions || canManageAssignments;
      const [
        rolesResult,
        catalogResult,
        rolePermissionsResult,
        assignmentsResult,
        assignmentStatusesResult,
        employeesResult,
        eventsResult,
      ] = await Promise.all([
        shouldLoadRoles
          ? supabase.from("admin_positions").select("*").order("name")
          : Promise.resolve({ data: [], error: null }),
        canManagePositions
          ? supabase.from("web_permission_catalog").select("*").order("module_id").order("code")
          : Promise.resolve({ data: [], error: null }),
        canManagePositions
          ? supabase.from("admin_position_permissions").select("*")
          : Promise.resolve({ data: [], error: null }),
        shouldLoadAssignments
          ? supabase.from("employee_positions").select("*").order("employee_id")
          : Promise.resolve({ data: [], error: null }),
        canManageAssignments
          ? supabase.from("web_employee_position_status").select("*")
          : Promise.resolve({ data: [], error: null }),
        canManageAssignments
          ? supabase.from("employees").select("id,name,employee_number,department_id,status").order("name")
          : Promise.resolve({ data: [], error: null }),
        canReadAudit
          ? supabase.from("web_admin_audit_log").select("*").order("created_at", { ascending: false }).limit(100)
          : Promise.resolve({ data: [], error: null }),
      ]);

      const failure =
        rolesResult.error ??
        catalogResult.error ??
        rolePermissionsResult.error ??
        assignmentsResult.error ??
        assignmentStatusesResult.error ??
        employeesResult.error ??
        eventsResult.error;
      if (failure) {
        if (failure.code === "42501") {
          throw new Error("رفضت قاعدة البيانات قراءة إعدادات الصلاحيات. لم يتم تجاوز RLS.");
        }
        throw new Error(
          "تعذر تحميل نظام الصلاحيات الديناميكي. تحقق من مراجعة وتطبيق Migration Web Admin؛ لم تُستخدم المناصب أو الحسابات التجريبية.",
        );
      }

      const next = {
        roles: rolesResult.data ?? [],
        catalog: catalogResult.data ?? [],
        rolePermissions: rolePermissionsResult.data ?? [],
        assignments: assignmentsResult.data ?? [],
        assignmentStatuses: assignmentStatusesResult.data ?? [],
        employees: employeesResult.data ?? [],
        events: eventsResult.data ?? [],
      };
      setSnapshot(next);
      setSelectedRoleId((current) =>
        current && next.roles.some((role) => role.id === current)
          ? current
          : next.roles[0]?.id ?? null,
      );
      setSelectedEmployeeId((current) =>
        current && next.employees.some((employee) => employee.id === current)
          ? current
          : next.employees[0]?.id ?? null,
      );
    } catch (cause) {
      setSnapshot(null);
      setError(cause instanceof Error ? cause.message : "تعذر تحميل الصلاحيات.");
    } finally {
      setLoading(false);
    }
  }, [accessState]);

  useEffect(() => {
    if (accessState.status !== "ready") return;
    const { access } = accessState;
    const allowedTabs: Array<"roles" | "assignments" | "audit"> = [];
    if (access.isSystemAdmin || access.permissions.includes("permissions.positions")) {
      allowedTabs.push("roles");
    }
    if (access.isSystemAdmin || access.permissions.includes("permissions.assignments")) {
      allowedTabs.push("assignments");
    }
    if (access.isSystemAdmin || access.permissions.includes("permissions.audit")) {
      allowedTabs.push("audit");
    }
    if (!allowedTabs.includes(tab)) setTab(allowedTabs[0] ?? "roles");
  }, [accessState, tab]);

  useEffect(() => {
    void load();
  }, [load, revision]);

  const selectedRole = snapshot?.roles.find((role) => role.id === selectedRoleId);
  async function createRole(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) {
      setError("اكتب اسم المنصب.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { error: createError } = await getSupabaseBrowserClient()
        .from("admin_positions")
        .insert({
          code: `role_${crypto.randomUUID()}`,
          name,
          description: newDescription.trim() || null,
        });
      if (createError) throw createError;
      setNewName("");
      setNewDescription("");
      setMessage("تم إنشاء المنصب.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر إنشاء المنصب.");
    } finally {
      setSaving(false);
    }
  }

  async function editRole(role: Role, patch: { name?: string; description?: string | null; is_active?: boolean }) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { error: updateError } = await getSupabaseBrowserClient()
        .from("admin_positions")
        .update(patch)
        .eq("id", role.id);
      if (updateError) throw updateError;
      setMessage("تم تحديث المنصب.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث المنصب.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRole(role: Role) {
    if (!snapshot) return;
    if (snapshot.assignments.some((assignment) => assignment.position_id === role.id)) {
      setError("لا يمكن حذف منصب له سجلات تعيين محفوظة. عطّله بدل حذف سجله.");
      return;
    }
    if (snapshot.rolePermissions.some((permission) => permission.position_id === role.id)) {
      setError("أزل صلاحيات المنصب أولًا قبل حذفه.");
      return;
    }
    if (!window.confirm(`تأكيد حذف المنصب «${role.name}»؟`)) return;
    setSaving(true);
    setError("");
    try {
      const { error: deleteError } = await getSupabaseBrowserClient()
        .from("admin_positions")
        .delete()
        .eq("id", role.id);
      if (deleteError) throw deleteError;
      setMessage("تم حذف المنصب.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر حذف المنصب.");
    } finally {
      setSaving(false);
    }
  }

  async function togglePermission(code: string, checked: boolean) {
    if (!selectedRole) return;
    setSaving(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const result = checked
        ? await supabase.from("admin_position_permissions").insert({
            position_id: selectedRole.id,
            permission_code: code,
          })
        : await supabase
            .from("admin_position_permissions")
            .delete()
            .eq("position_id", selectedRole.id)
            .eq("permission_code", code);
      if (result.error) throw result.error;
      setMessage("تم تحديث صلاحية المنصب.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث الصلاحيات.");
    } finally {
      setSaving(false);
    }
  }

  async function createPermission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = newPermissionCode.trim();
    if (!/^[a-z][a-z0-9_.-]{2,99}$/.test(code)) {
      setError("رمز الصلاحية يجب أن يكون معرفًا واضحًا مثل inventory.adjust.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const { error: createError } = await getSupabaseBrowserClient()
        .from("web_permission_catalog")
        .insert({
          code,
          label: newPermissionLabel.trim(),
          module_id: newPermissionModule.trim(),
          action: newPermissionAction,
        });
      if (createError) throw createError;
      setNewPermissionCode("");
      setNewPermissionLabel("");
      setMessage("تمت إضافة الصلاحية إلى الكتالوج.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذرت إضافة الصلاحية.");
    } finally {
      setSaving(false);
    }
  }

  async function setPermissionActive(permission: Permission, isActive: boolean) {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { error: updateError } = await getSupabaseBrowserClient()
        .from("web_permission_catalog")
        .update({ is_active: isActive })
        .eq("code", permission.code);
      if (updateError) throw updateError;
      setMessage(isActive ? "تم تفعيل الصلاحية." : "تم تعطيل الصلاحية.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث حالة الصلاحية.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAssignment(roleId: number, checked: boolean) {
    if (!selectedEmployeeId) {
      setError("اختر موظفًا أولًا.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const supabase = getSupabaseBrowserClient();
      const existing = snapshot?.assignments.find(
        (assignment) =>
          assignment.employee_id === selectedEmployeeId &&
          assignment.position_id === roleId,
      );
      const result = checked
        ? existing
          ? await supabase
              .from("web_employee_position_status")
              .upsert({
                employee_position_id: existing.id,
                is_active: true,
                updated_by: accessState.status === "ready" ? accessState.access.userId : null,
              })
          : await supabase
              .from("employee_positions")
              .insert({ employee_id: selectedEmployeeId, position_id: roleId })
        : existing
          ? await supabase
              .from("web_employee_position_status")
              .upsert({
                employee_position_id: existing.id,
                is_active: false,
                updated_by: accessState.status === "ready" ? accessState.access.userId : null,
              })
          : { error: null };
      if (result.error) throw result.error;
      setMessage("تم تحديث تعيين المنصب.");
      setRevision((value) => value + 1);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "تعذر تحديث التعيين.");
    } finally {
      setSaving(false);
    }
  }

  if (accessState.status === "loading" || loading) {
    return <PermissionMessage loading message="جارٍ تحميل المناصب والصلاحيات..." />;
  }

  if (accessState.status === "error" || !snapshot) {
    return (
      <PermissionMessage
        message={error || (accessState.status === "error" ? accessState.message : "تعذر تحميل إعدادات الصلاحيات.")}
        onRetry={() => setRevision((value) => value + 1)}
      />
    );
  }

  return (
    <section className="space-y-4">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-extrabold">المناصب والصلاحيات</h2>
          <p className="mt-1 text-[10px] leading-5 text-[#95877b]">
            تُحمّل المناصب والصلاحيات من قاعدة البيانات، وتفرض RLS الصلاحيات على مستوى Supabase.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRevision((value) => value + 1)}
          disabled={saving || loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#e9e3dc] px-3 py-2 text-[10px] font-bold disabled:opacity-50 dark:border-white/10"
        >
          <RefreshCw size={13} />
          تحديث
        </button>
      </header>

      {(error || message) && (
        <div
          className={`rounded-xl border px-3 py-2 text-[10px] leading-5 ${error ? "border-red-200 bg-red-50 text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200" : "border-[#cfe1d1] bg-[#f0f7f0] text-[#39734A] dark:border-[#39734A]/30 dark:bg-[#39734A]/10 dark:text-[#a9d4ad]"}`}
          role={error ? "alert" : "status"}
        >
          {error || message}
        </div>
      )}

      <nav className="flex gap-2 overflow-x-auto" role="tablist" aria-label="إدارة الصلاحيات">
        {([
          ["roles", "المناصب والصلاحيات", accessState.status === "ready" && (accessState.access.isSystemAdmin || accessState.access.permissions.includes("permissions.positions"))],
          ["assignments", "تعيينات الموظفين", accessState.status === "ready" && (accessState.access.isSystemAdmin || accessState.access.permissions.includes("permissions.assignments"))],
          ["audit", "سجل العمليات", accessState.status === "ready" && (accessState.access.isSystemAdmin || accessState.access.permissions.includes("permissions.audit"))],
        ] as const).filter(([, , allowed]) => allowed).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-w-max rounded-xl px-3 py-2 text-[10px] font-bold ${tab === id ? "bg-[#5A3A22] text-white" : "border border-[#e9e3dc] dark:border-white/10"}`}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === "roles" && (
        <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
          <section className="rounded-2xl border border-[#ebe5de] bg-white p-4 dark:border-white/10 dark:bg-[#201d19]">
            <h3 className="text-xs font-extrabold">إنشاء منصب</h3>
            <form className="mt-3 space-y-3" onSubmit={(event) => void createRole(event)}>
              <label className="block text-[10px] font-bold">
                الاسم
                <input required maxLength={120} value={newName} onChange={(event) => setNewName(event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-[#e9e3dc] bg-transparent px-3 text-[10px] dark:border-white/10" />
              </label>
              <label className="block text-[10px] font-bold">
                الوصف
                <textarea maxLength={500} value={newDescription} onChange={(event) => setNewDescription(event.target.value)} rows={3} className="mt-1.5 w-full rounded-lg border border-[#e9e3dc] bg-transparent px-3 py-2 text-[10px] dark:border-white/10" />
              </label>
              <button disabled={saving} type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#5A3A22] px-3 py-2 text-[10px] font-bold text-white disabled:opacity-50">
                <Plus size={13} /> إضافة
              </button>
            </form>
            <div className="mt-4 space-y-2">
              {snapshot.roles.map((role) => (
                <button key={role.id} type="button" onClick={() => setSelectedRoleId(role.id)} className={`w-full rounded-xl border p-3 text-right ${role.id === selectedRoleId ? "border-[#5A3A22]/30 bg-[#f7f1eb] dark:bg-[#5A3A22]/20" : "border-[#f0ece7] dark:border-white/[0.08]"}`}>
                  <span className="block text-[10px] font-extrabold">{role.name}</span>
                  <span className="mt-1 block text-[9px] text-[#95877b]">{role.is_active ? "نشط" : "معطل"}</span>
                </button>
              ))}
              {!snapshot.roles.length && <p className="py-5 text-center text-[10px] text-[#95877b]">لا توجد مناصب مسجلة.</p>}
            </div>
          </section>

          {selectedRole ? (
            <section className="rounded-2xl border border-[#ebe5de] bg-white p-4 dark:border-white/10 dark:bg-[#201d19]">
              <div className="flex flex-col justify-between gap-3 border-b border-[#f0ece7] pb-4 dark:border-white/10 sm:flex-row">
                <div className="grid flex-1 gap-2 sm:grid-cols-2">
                  <label className="text-[9px] font-bold">اسم المنصب<input key={`${selectedRole.id}-name`} defaultValue={selectedRole.name} maxLength={120} onBlur={(event) => { const name = event.target.value.trim(); if (name && name !== selectedRole.name) void editRole(selectedRole, { name }); }} className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-transparent px-2 text-[10px] dark:border-white/10" /></label>
                  <label className="text-[9px] font-bold">الوصف<input key={`${selectedRole.id}-description`} defaultValue={selectedRole.description ?? ""} maxLength={500} onBlur={(event) => { const description = event.target.value.trim() || null; if (description !== selectedRole.description) void editRole(selectedRole, { description }); }} className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-transparent px-2 text-[10px] dark:border-white/10" /></label>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 text-[9px] font-bold"><input type="checkbox" checked={selectedRole.is_active} disabled={saving} onChange={(event) => void editRole(selectedRole, { is_active: event.target.checked })} className="accent-[#5A3A22]" /> نشط</label>
                  <button type="button" disabled={saving} onClick={() => void deleteRole(selectedRole)} aria-label="حذف المنصب" className="rounded-lg border border-red-200 p-2 text-red-700 disabled:opacity-50 dark:border-red-500/20 dark:text-red-300"><Trash2 size={14} /></button>
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-xs font-extrabold">كتالوج الصلاحيات الفعّال</h3>
                <form onSubmit={(event) => void createPermission(event)} className="mt-3 grid gap-2 rounded-xl bg-[#faf8f5] p-3 dark:bg-white/[0.035] sm:grid-cols-2">
                  <label className="text-[9px] font-bold">رمز الصلاحية<input required value={newPermissionCode} onChange={(event) => setNewPermissionCode(event.target.value)} placeholder="inventory.adjust" dir="ltr" className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-white px-2 text-[9px] dark:border-white/10 dark:bg-[#201d19]" /></label>
                  <label className="text-[9px] font-bold">اسم الصلاحية<input required value={newPermissionLabel} onChange={(event) => setNewPermissionLabel(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-white px-2 text-[9px] dark:border-white/10 dark:bg-[#201d19]" /></label>
                  <label className="text-[9px] font-bold">الوحدة<input required value={newPermissionModule} onChange={(event) => setNewPermissionModule(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-white px-2 text-[9px] dark:border-white/10 dark:bg-[#201d19]" /></label>
                  <label className="text-[9px] font-bold">الإجراء<select value={newPermissionAction} onChange={(event) => setNewPermissionAction(event.target.value)} className="mt-1 h-9 w-full rounded-lg border border-[#e9e3dc] bg-white px-2 text-[9px] dark:border-white/10 dark:bg-[#201d19]">{["view", "create", "edit", "delete", "approve", "export", "manage"].map((action) => <option key={action} value={action}>{action}</option>)}</select></label>
                  <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#5A3A22] px-3 py-2 text-[9px] font-bold text-white disabled:opacity-50 sm:col-span-2"><Plus size={12} /> إضافة صلاحية</button>
                </form>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {snapshot.catalog.map((permission) => {
                    const rolePermission = snapshot.rolePermissions.some(
                      (item) =>
                        item.position_id === selectedRole.id &&
                        item.permission_code === permission.code,
                    );
                    return (
                      <div key={permission.code} className="flex items-center justify-between gap-3 rounded-lg border border-[#f0ece7] px-3 py-2.5 text-[9px] dark:border-white/[0.08]">
                        <span>
                          <span className="block font-bold">{permission.label}</span>
                          <span className="mt-1 block font-mono text-[8px] text-[#95877b]" dir="ltr">{permission.code}</span>
                          {!permission.is_active && <span className="mt-1 block text-[8px] text-[#a74b41]">معطّلة</span>}
                        </span>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5" title="تفعيل الصلاحية في النظام">
                            <span>فعّالة</span>
                            <input
                              type="checkbox"
                              disabled={saving}
                              checked={permission.is_active}
                              onChange={(event) => void setPermissionActive(permission, event.target.checked)}
                              className="h-4 w-4 accent-[#39734A]"
                            />
                          </label>
                          <label className="flex items-center gap-1.5" title="إسناد الصلاحية لهذا المنصب">
                            <span>للمنصب</span>
                            <input
                              type="checkbox"
                              disabled={saving || (!permission.is_active && !rolePermission)}
                              checked={rolePermission}
                              onChange={(event) => void togglePermission(permission.code, event.target.checked)}
                              className="h-4 w-4 accent-[#5A3A22]"
                            />
                          </label>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#d9cfc4] p-8 text-center text-[10px] text-[#95877b] dark:border-white/15">أنشئ منصبًا أو اختره لإدارة الصلاحيات.</p>
          )}
        </div>
      )}

      {tab === "assignments" && (
        <section className="rounded-2xl border border-[#ebe5de] bg-white p-4 dark:border-white/10 dark:bg-[#201d19]">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-[10px] font-bold">الموظف
              <select value={selectedEmployeeId ?? ""} onChange={(event) => setSelectedEmployeeId(event.target.value ? Number(event.target.value) : null)} className="mt-1.5 h-10 w-full rounded-lg border border-[#e9e3dc] bg-white px-3 text-[10px] dark:border-white/10 dark:bg-[#201d19]">
                <option value="">اختر موظفًا</option>
                {snapshot.employees.map((employee) => <option key={employee.id} value={employee.id}>{employee.employee_number || employee.id} · {employee.name || "اسم غير متاح"}</option>)}
              </select>
            </label>
            <p className="self-end text-[9px] leading-5 text-[#95877b]">التعيينات مرتبطة بمعرّف الموظف فقط؛ صلاحية المنصب لا تعتمد على اسمه أو دوره النصي.</p>
          </div>
          {!snapshot.employees.length && <p className="mt-4 text-[10px] text-[#95877b]">لا توجد سجلات موظفين متاحة بعد تنظيف البيانات التجريبية وإدخال الموظفين الفعليين.</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {snapshot.roles.map((role) => {
              const assignment = snapshot.assignments.find((item) => item.employee_id === selectedEmployeeId && item.position_id === role.id);
              const assignmentStatus = snapshot.assignmentStatuses.find(
                (item) => item.employee_position_id === assignment?.id,
              );
              return (
                <label key={role.id} className="flex items-center justify-between rounded-xl border border-[#f0ece7] p-3 text-[10px] dark:border-white/[0.08]">
                  <span>{role.name}{!role.is_active && <span className="mr-2 text-[8px] text-[#a74b41]">معطل</span>}</span>
                  <input type="checkbox" disabled={saving || !selectedEmployeeId || !role.is_active} checked={Boolean(assignment && assignmentStatus?.is_active !== false)} onChange={(event) => void toggleAssignment(role.id, event.target.checked)} className="h-4 w-4 accent-[#5A3A22]" />
                </label>
              );
            })}
          </div>
        </section>
      )}

      {tab === "audit" && (
        <section className="overflow-x-auto rounded-2xl border border-[#ebe5de] bg-white dark:border-white/10 dark:bg-[#201d19]">
          <table className="w-full min-w-[600px] text-right">
            <thead><tr className="border-b border-[#f0ece7] text-[9px] dark:border-white/10"><th className="px-3 py-3">الوقت</th><th className="px-3 py-3">المنفذ</th><th className="px-3 py-3">العملية</th><th className="px-3 py-3">الكيان</th><th className="px-3 py-3">المعرّف</th></tr></thead>
            <tbody>
              {snapshot.events.map((event) => <tr key={event.id} className="border-b border-[#f5f1ed] text-[9px] last:border-0 dark:border-white/[0.06]"><td className="px-3 py-3">{new Date(event.created_at).toLocaleString("ar-EG")}</td><td className="px-3 py-3 font-mono" dir="ltr">{event.actor_user_id}</td><td className="px-3 py-3">{event.action}</td><td className="px-3 py-3">{event.entity_type}</td><td className="px-3 py-3 font-mono" dir="ltr">{event.entity_id || "—"}</td></tr>)}
              {!snapshot.events.length && <tr><td colSpan={5} className="px-3 py-10 text-center text-[10px] text-[#95877b]">لا توجد عمليات مسجلة.</td></tr>}
            </tbody>
          </table>
        </section>
      )}
    </section>
  );
}

function PermissionMessage({
  message,
  loading = false,
  onRetry,
}: {
  message: string;
  loading?: boolean;
  onRetry?: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#ead8b8] bg-[#fffaf1] p-5 text-[#765629] dark:border-[#C49A55]/25 dark:bg-[#C49A55]/[0.08] dark:text-[#e6c48e]">
      <div className="flex items-start gap-3">
        {loading ? <LoaderCircle size={17} className="mt-0.5 animate-spin" /> : <AlertTriangle size={17} className="mt-0.5" />}
        <div className="flex-1">
          <h2 className="text-xs font-extrabold">تعذر تحميل إعدادات الصلاحيات</h2>
          <p className="mt-1 text-[10px] leading-5">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-current/20 px-3 py-2 text-[9px] font-bold">
          <RefreshCw size={12} /> إعادة المحاولة
        </button>
      )}
    </section>
  );
}
