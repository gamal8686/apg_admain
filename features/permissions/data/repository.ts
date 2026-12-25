import type {
  AdminPositionRow,
  EmployeePositionRow,
  EmployeeRow,
} from "./database.types";
import { PermissionsDataError } from "./errors";
import { getSupabaseBrowserClient } from "./supabase-browser";

export type PermissionReadSnapshot = {
  positions: AdminPositionRow[];
  assignments: EmployeePositionRow[];
  employees: Pick<EmployeeRow, "id" | "name" | "employee_number" | "department_id" | "status">[];
};

// Fail closed using the supplied RLS inventory; employees GRANTs are still unverified.
const verifiedReadAccess = {
  systemAdmins: false,
  positions: false,
  assignments: false,
  employees: false,
} as const;

export const permissionDataReadiness = {
  systemAdmins: "لا توجد سياسة SELECT ظاهرة على system_admins في نتائج فحص RLS.",
  positions: "لا توجد سياسة SELECT ظاهرة على admin_positions في نتائج فحص RLS.",
  assignments: "لا توجد سياسة SELECT ظاهرة على employee_positions في نتائج فحص RLS.",
  employees: "توجد سياسة SELECT عامة، لكن GRANTS لم تُفحص؛ لذلك لم يُعتمد الوصول للبيانات الشخصية.",
  permissionCatalog: "لا يوجد جدول كتالوج صلاحيات معتمد ضمن المخطط الذي تم فحصه.",
  individualOverrides: "لا يوجد جدول استثناءات فردية معتمد ضمن المخطط الذي تم فحصه.",
  auditLog: "لا يوجد جدول سجل تدقيق للصلاحيات معتمد ضمن المخطط الذي تم فحصه.",
} as const;

export async function loadPermissionReadSnapshot(): Promise<PermissionReadSnapshot> {
  const supabase = getSupabaseBrowserClient();

  if (!verifiedReadAccess.systemAdmins) {
    throw new PermissionsDataError(
      "unverified-access",
      `${permissionDataReadiness.systemAdmins} لا يمكن التحقق من مسؤول النظام بأمان، لذلك لم تُقرأ أي جداول.`,
    );
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError) {
    if (authError.message.toLowerCase().includes("session")) {
      throw new PermissionsDataError("unauthenticated", "لا توجد جلسة Supabase مسجلة لهذا المتصفح.");
    }
    throw new PermissionsDataError("read-failed", `تعذر التحقق من جلسة المستخدم: ${authError.message}`);
  }
  if (!authData.user) {
    throw new PermissionsDataError("unauthenticated", "لا توجد جلسة Supabase مسجلة لهذا المتصفح.");
  }

  const { data: admin, error: adminError } = await supabase
    .from("system_admins")
    .select("user_id")
    .eq("user_id", authData.user.id)
    .maybeSingle();
  if (adminError) throw readError("system_admins", adminError);
  if (!admin) {
    throw new PermissionsDataError("not-system-admin", "تعذر إثبات أن الحساب الحالي مسؤول نظام.");
  }

  if (!verifiedReadAccess.positions || !verifiedReadAccess.assignments || !verifiedReadAccess.employees) {
    throw new PermissionsDataError(
      "unverified-access",
      "لم يتم التحقق من صلاحيات القراءة اللازمة للمناصب والإسنادات والموظفين. لم تُرسل استعلامات لهذه الجداول.",
    );
  }

  const [positionsResult, assignmentsResult, employeesResult] = await Promise.all([
    supabase.from("admin_positions").select("id,name,code,description,is_active,created_at"),
    supabase.from("employee_positions").select("id,employee_id,position_id,created_at"),
    supabase.from("employees").select("id,name,employee_number,department_id,status"),
  ]);

  if (positionsResult.error) throw readError("admin_positions", positionsResult.error);
  if (assignmentsResult.error) throw readError("employee_positions", assignmentsResult.error);
  if (employeesResult.error) throw readError("employees", employeesResult.error);

  return {
    positions: positionsResult.data,
    assignments: assignmentsResult.data,
    employees: employeesResult.data,
  };
}

function readError(table: string, error: { code?: string; status?: number; message: string }) {
  if (error.code === "42501" || error.status === 401 || error.status === 403) {
    return new PermissionsDataError(
      "read-denied",
      `رفضت قاعدة البيانات قراءة ${table} بسبب GRANT أو RLS. لم تتم محاولة تجاوز الحماية.`,
    );
  }
  return new PermissionsDataError("read-failed", `تعذرت قراءة ${table}: ${error.message}`);
}
