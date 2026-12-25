import type { ModuleId } from "./navigation";

export type PermissionAction =
  | "view"
  | "create"
  | "edit"
  | "delete"
  | "approve"
  | "export"
  | "manage";

export type PermissionDefinition = {
  code: string;
  moduleId: ModuleId;
  action: PermissionAction;
  label: string;
};

export const permissionDefinitions: PermissionDefinition[] = [
  { code: "overview.view", moduleId: "overview", action: "view", label: "مشاهدة الرئيسية" },
  { code: "employees.view", moduleId: "employees", action: "view", label: "مشاهدة الموظفين" },
  { code: "employees.create", moduleId: "employees", action: "create", label: "إضافة موظف" },
  { code: "employees.edit", moduleId: "employees", action: "edit", label: "تعديل موظف" },
  { code: "employees.delete", moduleId: "employees", action: "delete", label: "حذف موظف" },
  { code: "employees.approve", moduleId: "employees", action: "approve", label: "اعتماد حساب موظف" },
  { code: "departments.view", moduleId: "departments", action: "view", label: "مشاهدة الأقسام والورديات" },
  { code: "departments.create", moduleId: "departments", action: "create", label: "إضافة قسم أو وردية" },
  { code: "departments.edit", moduleId: "departments", action: "edit", label: "تعديل قسم أو وردية" },
  { code: "departments.delete", moduleId: "departments", action: "delete", label: "حذف قسم أو وردية" },
  { code: "inventory.view", moduleId: "inventory", action: "view", label: "مشاهدة المنتجات والمخزون" },
  { code: "inventory.create", moduleId: "inventory", action: "create", label: "إضافة منتج" },
  { code: "inventory.edit", moduleId: "inventory", action: "edit", label: "تعديل منتج أو رصيد" },
  { code: "inventory.delete", moduleId: "inventory", action: "delete", label: "حذف منتج" },
  { code: "inventory.export", moduleId: "inventory", action: "export", label: "تصدير المخزون" },
  { code: "loading.view", moduleId: "loading", action: "view", label: "مشاهدة السيارات والتحميل" },
  { code: "loading.create", moduleId: "loading", action: "create", label: "إنشاء تحميل" },
  { code: "loading.edit", moduleId: "loading", action: "edit", label: "تعديل تحميل" },
  { code: "loading.delete", moduleId: "loading", action: "delete", label: "إلغاء تحميل" },
  { code: "loading.approve", moduleId: "loading", action: "approve", label: "اعتماد التحميل" },
  { code: "loading.export", moduleId: "loading", action: "export", label: "تصدير سجل التحميل" },
  { code: "waiting.view", moduleId: "waiting", action: "view", label: "مشاهدة سيارات الانتظار" },
  { code: "waiting.manage", moduleId: "waiting", action: "manage", label: "إدارة سيارات الانتظار" },
  { code: "history.view", moduleId: "history", action: "view", label: "مشاهدة سجل التحميل" },
  { code: "history.export", moduleId: "history", action: "export", label: "تصدير سجل التحميل" },
  { code: "storage.view", moduleId: "storage", action: "view", label: "مشاهدة المخازن" },
  { code: "storage.create", moduleId: "storage", action: "create", label: "إضافة مخزون" },
  { code: "storage.edit", moduleId: "storage", action: "edit", label: "تعديل المخازن" },
  { code: "storage.delete", moduleId: "storage", action: "delete", label: "صرف أو حذف مخزون" },
  { code: "storage.export", moduleId: "storage", action: "export", label: "تصدير المخزون" },
  { code: "doctor.view", moduleId: "doctor", action: "view", label: "مشاهدة لوحة الطبيب" },
  { code: "announcements.view", moduleId: "announcements", action: "view", label: "مشاهدة الإعلانات" },
  { code: "announcements.create", moduleId: "announcements", action: "create", label: "إضافة إعلان" },
  { code: "announcements.edit", moduleId: "announcements", action: "edit", label: "تعديل إعلان" },
  { code: "announcements.delete", moduleId: "announcements", action: "delete", label: "حذف إعلان" },
  { code: "instructions.view", moduleId: "instructions", action: "view", label: "مشاهدة التعليمات" },
  { code: "instructions.create", moduleId: "instructions", action: "create", label: "إضافة تعليمات" },
  { code: "instructions.edit", moduleId: "instructions", action: "edit", label: "تعديل التعليمات" },
  { code: "instructions.delete", moduleId: "instructions", action: "delete", label: "حذف التعليمات" },
  { code: "salaries.view", moduleId: "salaries", action: "view", label: "مشاهدة الرواتب" },
  { code: "salaries.create", moduleId: "salaries", action: "create", label: "إضافة بند راتب" },
  { code: "salaries.edit", moduleId: "salaries", action: "edit", label: "تعديل الرواتب" },
  { code: "salaries.delete", moduleId: "salaries", action: "delete", label: "حذف بند راتب" },
  { code: "salaries.approve", moduleId: "salaries", action: "approve", label: "اعتماد الرواتب" },
  { code: "salaries.export", moduleId: "salaries", action: "export", label: "تصدير الرواتب" },
  { code: "permissions.positions", moduleId: "permissions", action: "manage", label: "إدارة المناصب" },
  { code: "permissions.assignments", moduleId: "permissions", action: "manage", label: "إسناد المناصب" },
  { code: "permissions.overrides", moduleId: "permissions", action: "manage", label: "إدارة الاستثناءات الفردية" },
  { code: "permissions.audit", moduleId: "activity", action: "view", label: "مشاهدة سجل التدقيق" },
  { code: "holidays.view", moduleId: "holidays", action: "view", label: "مشاهدة الإجازات" },
  { code: "holidays.create", moduleId: "holidays", action: "create", label: "إضافة إجازة" },
  { code: "holidays.edit", moduleId: "holidays", action: "edit", label: "تعديل إجازة" },
  { code: "holidays.approve", moduleId: "holidays", action: "approve", label: "اعتماد أو رفض إجازة" },
  { code: "holidays.delete", moduleId: "holidays", action: "delete", label: "حذف إجازة" },
  { code: "reports.view", moduleId: "reports", action: "view", label: "مشاهدة التقارير" },
  { code: "reports.export", moduleId: "reports", action: "export", label: "تصدير التقارير" },
  { code: "settings.view", moduleId: "settings", action: "view", label: "مشاهدة الإعدادات" },
  { code: "settings.edit", moduleId: "settings", action: "edit", label: "تعديل الإعدادات" },
];

export const moduleViewPermission: Partial<Record<ModuleId, string>> = {
  overview: "overview.view",
  employees: "employees.view",
  departments: "departments.view",
  inventory: "inventory.view",
  loading: "loading.view",
  waiting: "waiting.view",
  history: "history.view",
  storage: "storage.view",
  doctor: "doctor.view",
  announcements: "announcements.view",
  instructions: "instructions.view",
  salaries: "salaries.view",
  permissions: "permissions.positions",
  settings: "settings.view",
  holidays: "holidays.view",
  reports: "reports.view",
  activity: "permissions.audit",
};
