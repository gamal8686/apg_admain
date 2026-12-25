import type { DataGridColumn } from "@/components/data-grid";
import type { Database } from "@/types/database.types";
import type { EditorField } from "./record-editor";

type PublicTableName = keyof Database["public"]["Tables"];

export type ResourceId =
  | "employees"
  | "departments"
  | "shifts"
  | "glass_products"
  | "storage_locations"
  | "product_storage"
  | "car"
  | "car_items"
  | "waiting_cars"
  | "waiting_car_items"
  | "new_storage"
  | "new_storage_items"
  | "salary_details"
  | "salary_items"
  | "orders"
  | "holidays"
  | "penalties"
  | "doctor"
  | "web_admin_audit_log";

export type ResourceDefinition = {
  id: ResourceId;
  table: PublicTableName;
  title: string;
  description: string;
  selectColumns?: string;
  searchColumn: string;
  defaultSort: string;
  viewPermission: string;
  exportPermission?: string;
  createPermission?: string;
  editPermission?: string;
  approvePermission?: string;
  deletePermission?: string;
  columns: DataGridColumn[];
  fields?: EditorField[];
  filter?: "announcements" | "instructions";
};

const auditView: DataGridColumn = {
  key: "status",
  label: "الحالة",
  sortable: true,
};

export const resources: Record<ResourceId, ResourceDefinition> = {
  employees: {
    id: "employees",
    table: "employees",
    title: "الموظفون",
    description: "بيانات الموظفين المسجلة في APG، دون حقول الدور أو الربط القابل للتغيير.",
    selectColumns: "id,employee_number,name,department_id,shift_id,job_title,status,phone,address",
    searchColumn: "name",
    defaultSort: "id",
    viewPermission: "employees.view",
    createPermission: "employees.create",
    editPermission: "employees.edit",
    deletePermission: "employees.delete",
    columns: [
      { key: "employee_number", label: "رقم الموظف", sortable: true },
      { key: "name", label: "الاسم", sortable: true },
      { key: "department_id", label: "القسم" },
      { key: "shift_id", label: "الوردية" },
      { key: "job_title", label: "المسمى الوظيفي" },
      { key: "phone", label: "الهاتف" },
      { key: "address", label: "العنوان" },
      { key: "status", label: "الحالة", sortable: true },
    ],
    fields: [
      { name: "employee_number", label: "رقم الموظف", type: "text", maxLength: 64 },
      { name: "name", label: "اسم الموظف", type: "text", required: true, maxLength: 200 },
      { name: "phone", label: "الهاتف", type: "text", maxLength: 64 },
      { name: "address", label: "العنوان", type: "textarea", maxLength: 500 },
      { name: "department_id", label: "القسم", type: "select", valueType: "number", required: true, min: 1 },
      { name: "shift_id", label: "الوردية", type: "select", valueType: "number", min: 1 },
      { name: "job_title", label: "المسمى الوظيفي", type: "text", maxLength: 200 },
      { name: "status", label: "الحالة", type: "text", maxLength: 64 },
    ],
  },
  departments: {
    id: "departments",
    table: "departments",
    title: "الأقسام",
    description: "إدارة الأقسام مع احترام علاقات الموظفين والطلبات.",
    searchColumn: "name",
    defaultSort: "id",
    viewPermission: "departments.view",
    createPermission: "departments.create",
    editPermission: "departments.edit",
    deletePermission: "departments.delete",
    columns: [
      { key: "id", label: "المعرّف", sortable: true },
      { key: "name", label: "اسم القسم", sortable: true },
    ],
    fields: [{ name: "name", label: "اسم القسم", type: "text", required: true, maxLength: 160 }],
  },
  shifts: {
    id: "shifts",
    table: "shifts",
    title: "الورديات",
    description: "إدارة الورديات المستخدمة في سجلات الموظفين والطلبات.",
    searchColumn: "name",
    defaultSort: "id",
    viewPermission: "departments.view",
    createPermission: "departments.create",
    editPermission: "departments.edit",
    deletePermission: "departments.delete",
    columns: [
      { key: "id", label: "المعرّف", sortable: true },
      { key: "name", label: "اسم الوردية", sortable: true },
      { key: "text", label: "الوصف" },
    ],
    fields: [
      { name: "name", label: "اسم الوردية", type: "text", required: true, maxLength: 160 },
      { name: "text", label: "الوصف", type: "textarea", maxLength: 500 },
    ],
  },
  glass_products: {
    id: "glass_products",
    table: "glass_products",
    title: "المنتجات الزجاجية",
    description: "المنتجات وأرصدة الطبالي والزجاجات والقيمة المحسوبة.",
    searchColumn: "name",
    defaultSort: "name",
    viewPermission: "inventory.view",
    exportPermission: "inventory.export",
    createPermission: "inventory.create",
    editPermission: "inventory.edit",
    deletePermission: "inventory.delete",
    columns: [
      { key: "name", label: "المنتج", sortable: true },
      { key: "glass_type", label: "النوع" },
      { key: "rows_per_pallet", label: "صفوف/بالتة" },
      { key: "bottles_per_pallet", label: "زجاجات/بالتة" },
      { key: "pallet_balance", label: "رصيد الطبالي" },
      { key: "bottle_balance", label: "رصيد الزجاجات" },
      { key: "total_bottles_value", label: "القيمة الإجمالية" },
    ],
    fields: [
      { name: "name", label: "اسم المنتج", type: "text", required: true, maxLength: 200 },
      { name: "glass_type", label: "نوع الزجاج", type: "text", required: true, maxLength: 100 },
      { name: "rows_per_pallet", label: "عدد الصفوف في البالتة", type: "number", required: true, min: 1 },
      { name: "bottles_per_pallet", label: "عدد الزجاجات في البالتة", type: "number", required: true, min: 1 },
      { name: "weight", label: "الوزن", type: "text", required: true, maxLength: 80 },
      { name: "bottle_price", label: "سعر الزجاجة", type: "number", min: 0 },
    ],
  },
  storage_locations: {
    id: "storage_locations",
    table: "storage_locations",
    title: "مواقع التخزين",
    description: "المواقع المرتبطة بالمنتجات في المخازن.",
    searchColumn: "name",
    defaultSort: "id",
    viewPermission: "storage.view",
    createPermission: "storage.create",
    editPermission: "storage.edit",
    deletePermission: "storage.delete",
    columns: [
      { key: "id", label: "المعرّف", sortable: true },
      { key: "name", label: "الموقع", sortable: true },
      { key: "description", label: "الوصف" },
    ],
    fields: [
      { name: "name", label: "اسم موقع التخزين", type: "text", required: true, maxLength: 200 },
      { name: "description", label: "الوصف", type: "textarea", maxLength: 500 },
    ],
  },
  product_storage: {
    id: "product_storage",
    table: "product_storage",
    title: "توزيع المنتجات على المواقع",
    description: "روابط المنتجات بمواقع التخزين المسجلة.",
    searchColumn: "note",
    defaultSort: "id",
    viewPermission: "storage.view",
    createPermission: "storage.create",
    editPermission: "storage.edit",
    deletePermission: "storage.delete",
    columns: [
      { key: "id", label: "المعرّف", sortable: true },
      { key: "product_id", label: "معرّف المنتج" },
      { key: "location_id", label: "معرّف الموقع" },
      { key: "note", label: "ملاحظات" },
    ],
    fields: [
      { name: "product_id", label: "المنتج", type: "select", required: true },
      { name: "location_id", label: "موقع التخزين", type: "select", valueType: "number", required: true, min: 1 },
      { name: "note", label: "ملاحظات", type: "textarea", maxLength: 500 },
    ],
  },
  car: {
    id: "car",
    table: "car",
    title: "السيارات والتحميلات",
    description: "السيارات الحالية. الانتقال للمخازن أو الانتظار يستخدم دوال RPC القائمة.",
    searchColumn: "company_name",
    defaultSort: "created_at",
    viewPermission: "loading.view",
    createPermission: "loading.create",
    exportPermission: "loading.export",
    deletePermission: "loading.delete",
    columns: [
      { key: "order_number", label: "رقم الشحنة", sortable: true },
      { key: "company_name", label: "الشركة", sortable: true },
      { key: "pallet_count", label: "الطبالي" },
      { key: "quantity_ml", label: "الكمية/مل" },
      { key: "status", label: "الحالة", sortable: true },
      { key: "created_at", label: "تاريخ الإنشاء", sortable: true },
    ],
  },
  car_items: {
    id: "car_items",
    table: "car_items",
    title: "تفاصيل السيارات",
    description: "تفاصيل المنتجات المرتبطة بكل سيارة.",
    searchColumn: "product_name",
    defaultSort: "created_at",
    viewPermission: "loading.view",
    columns: [
      { key: "car_id", label: "رقم السيارة", sortable: true },
      { key: "product_name", label: "المنتج", sortable: true },
      { key: "quantity", label: "الكمية" },
      { key: "quality_ml", label: "السعة/مل" },
      { key: "bottles_per_package", label: "زجاجات/عبوة" },
    ],
  },
  waiting_cars: {
    id: "waiting_cars",
    table: "waiting_cars",
    title: "سيارات الانتظار",
    description: "حالة السيارات المنتظرة وإجراءاتها المتاحة.",
    searchColumn: "company_name",
    defaultSort: "moved_at",
    viewPermission: "waiting.view",
    columns: [
      { key: "order_number", label: "رقم الشحنة", sortable: true },
      { key: "company_name", label: "الشركة", sortable: true },
      { key: "pallet_count", label: "الطبالي" },
      { key: "status", label: "الحالة", sortable: true },
      { key: "moved_at", label: "وقت الانتظار", sortable: true },
    ],
  },
  waiting_car_items: {
    id: "waiting_car_items",
    table: "waiting_car_items",
    title: "تفاصيل سيارات الانتظار",
    description: "تفاصيل المنتجات المحفوظة مع كل سيارة انتظار.",
    searchColumn: "product_name",
    defaultSort: "created_at",
    viewPermission: "waiting.view",
    columns: [
      { key: "waiting_car_id", label: "رقم سيارة الانتظار", sortable: true },
      { key: "product_name", label: "المنتج", sortable: true },
      { key: "quantity", label: "الكمية" },
      { key: "quality_ml", label: "السعة/مل" },
      { key: "bottles_per_package", label: "زجاجات/عبوة" },
    ],
  },
  new_storage: {
    id: "new_storage",
    table: "new_storage",
    title: "سجل التخزين والتحميل",
    description: "سجلات السيارات التي نُقلت إلى المخزن وتوقيت التحميل.",
    searchColumn: "company_name",
    defaultSort: "loaded_at",
    viewPermission: "history.view",
    exportPermission: "history.export",
    columns: [
      { key: "order_number", label: "رقم الشحنة", sortable: true },
      { key: "company_name", label: "الشركة", sortable: true },
      { key: "pallet_count", label: "الطبالي" },
      { key: "status", label: "الحالة" },
      { key: "loaded_at", label: "وقت التحميل", sortable: true },
    ],
  },
  new_storage_items: {
    id: "new_storage_items",
    table: "new_storage_items",
    title: "تفاصيل التخزين",
    description: "تفاصيل المنتجات في سجلات التخزين.",
    searchColumn: "product_name",
    defaultSort: "created_at",
    viewPermission: "history.view",
    columns: [
      { key: "storage_id", label: "رقم التخزين", sortable: true },
      { key: "product_name", label: "المنتج", sortable: true },
      { key: "quantity", label: "الكمية" },
      { key: "quality_ml", label: "السعة/مل" },
      { key: "bottles_per_package", label: "زجاجات/عبوة" },
    ],
  },
  salary_details: {
    id: "salary_details",
    table: "salary_details",
    title: "ملخص الرواتب",
    description: "بيانات مالية لا تظهر إلا للموظف المرتبط أو لصاحب صلاحية الرواتب والطبيب.",
    searchColumn: "employee_name",
    defaultSort: "id",
    viewPermission: "salaries.view",
    exportPermission: "salaries.export",
    columns: [
      { key: "employee_id", label: "رقم الموظف", sortable: true },
      { key: "employee_name", label: "الموظف", sortable: true },
      { key: "total_salary", label: "إجمالي الراتب", sortable: true },
    ],
  },
  salary_items: {
    id: "salary_items",
    table: "salary_items",
    title: "بنود الرواتب",
    description: "تفاصيل بنود الرواتب بأسماء الأعمدة العربية المسجلة في قاعدة البيانات.",
    searchColumn: "employee_name",
    defaultSort: "id",
    viewPermission: "salaries.view",
    columns: [
      { key: "employee_id", label: "رقم الموظف", sortable: true },
      { key: "employee_name", label: "الموظف", sortable: true },
      { key: "الراتب الأساسي", label: "الراتب الأساسي" },
      { key: "التأمين", label: "التأمين" },
      { key: "بدل الانتقال", label: "بدل الانتقال" },
      { key: "بدل حركة", label: "بدل حركة" },
      { key: "المكافأة", label: "المكافأة" },
      { key: "الضرائب", label: "الضرائب" },
      { key: "الغياب", label: "الغياب" },
    ],
  },
  orders: {
    id: "orders",
    table: "orders",
    title: "الرسائل والتعليمات",
    description: "رسائل الشركة والأقسام والورديات والموظفين مع تاريخ الانتهاء.",
    searchColumn: "title",
    defaultSort: "created_at",
    viewPermission: "announcements.view",
    createPermission: "announcements.create",
    editPermission: "announcements.edit",
    deletePermission: "announcements.delete",
    columns: [
      { key: "title", label: "العنوان", sortable: true },
      { key: "target_type", label: "نوع الاستهداف", sortable: true },
      { key: "department_id", label: "القسم" },
      { key: "shift_id", label: "الوردية" },
      { key: "employee_id", label: "الموظف" },
      { key: "expires_at", label: "ينتهي في", sortable: true },
    ],
    fields: [
      {
        name: "target_type",
        label: "نوع الاستهداف",
        type: "select",
        required: true,
        options: [
          { value: "company", label: "الشركة" },
          { value: "department", label: "قسم" },
          { value: "shift", label: "وردية" },
          { value: "employee", label: "موظف" },
        ],
      },
      { name: "title", label: "العنوان", type: "text", required: true, maxLength: 200 },
      { name: "text", label: "الملخص", type: "textarea", required: true, maxLength: 1000 },
      { name: "content", label: "التفاصيل", type: "textarea", required: true, maxLength: 10000 },
      { name: "department_id", label: "القسم (اختياري)", type: "select", valueType: "number", min: 1 },
      { name: "shift_id", label: "الوردية (اختياري)", type: "select", valueType: "number", min: 1 },
      { name: "employee_id", label: "الموظف (اختياري)", type: "select", valueType: "number", min: 1 },
      { name: "expires_at", label: "تاريخ الانتهاء (اختياري)", type: "datetime-local" },
    ],
    filter: "announcements",
  },
  holidays: {
    id: "holidays",
    table: "holidays",
    title: "الإجازات",
    description: "متابعة الإجازات وربطها بالموظفين وحالة الاعتماد.",
    searchColumn: "reason",
    defaultSort: "start_date",
    viewPermission: "holidays.view",
    createPermission: "holidays.create",
    editPermission: "holidays.edit",
    approvePermission: "holidays.approve",
    deletePermission: "holidays.delete",
    columns: [
      { key: "employee_id", label: "رقم الموظف", sortable: true },
      { key: "type", label: "النوع", sortable: true },
      { key: "start_date", label: "من", sortable: true },
      { key: "end_date", label: "إلى", sortable: true },
      { key: "reason", label: "السبب" },
      auditView,
    ],
    fields: [
      { name: "employee_id", label: "الموظف", type: "select", valueType: "number", required: true, min: 1 },
      { name: "type", label: "نوع الإجازة", type: "text", required: true, maxLength: 80 },
      { name: "start_date", label: "من تاريخ", type: "date", required: true },
      { name: "end_date", label: "إلى تاريخ", type: "date", required: true },
      { name: "reason", label: "السبب", type: "textarea", maxLength: 1000 },
    ],
  },
  penalties: {
    id: "penalties",
    table: "penalties",
    title: "الجزاءات",
    description: "إدارة سجل الجزاءات مع ترك قيم الرواتب وطريقة احتسابها كما هي في النظام.",
    searchColumn: "reason",
    defaultSort: "penalty_date",
    viewPermission: "salaries.view",
    createPermission: "salaries.create",
    editPermission: "salaries.edit",
    deletePermission: "salaries.delete",
    columns: [
      { key: "employee_id", label: "رقم الموظف", sortable: true },
      { key: "reason", label: "السبب" },
      { key: "amount", label: "المبلغ", sortable: true },
      { key: "penalty_date", label: "التاريخ", sortable: true },
      { key: "Side", label: "الجهة" },
      auditView,
    ],
    fields: [
      { name: "employee_id", label: "الموظف", type: "select", valueType: "number", required: true, min: 1 },
      { name: "reason", label: "السبب", type: "textarea", required: true, maxLength: 1000 },
      { name: "amount", label: "المبلغ (اختياري)", type: "number" },
      { name: "penalty_date", label: "تاريخ الجزاء", type: "date", required: true },
      { name: "Side", label: "الجهة (اختياري)", type: "text", maxLength: 200 },
    ],
  },
  doctor: {
    id: "doctor",
    table: "doctor",
    title: "بيانات الطبيب",
    description: "بيانات الطبيب للقراءة فقط، وتُحكم رؤيتها بسياسات Supabase.",
    selectColumns: "id,name,job_title,salary,updated_at",
    searchColumn: "name",
    defaultSort: "id",
    viewPermission: "doctor.view",
    columns: [
      { key: "name", label: "الاسم", sortable: true },
      { key: "job_title", label: "المسمى الوظيفي" },
      { key: "salary", label: "الراتب" },
      { key: "updated_at", label: "آخر تحديث", sortable: true },
    ],
  },
  web_admin_audit_log: {
    id: "web_admin_audit_log",
    table: "web_admin_audit_log",
    title: "سجل العمليات الإدارية",
    description: "سجل غير قابل للتعديل لعمليات النظام والصلاحيات.",
    searchColumn: "action",
    defaultSort: "created_at",
    viewPermission: "permissions.audit",
    columns: [
      { key: "created_at", label: "الوقت", sortable: true },
      { key: "actor_user_id", label: "المنفذ" },
      { key: "action", label: "العملية", sortable: true },
      { key: "entity_type", label: "الكيان" },
      { key: "entity_id", label: "معرّف السجل" },
      { key: "details", label: "التفاصيل" },
    ],
  },
};

export const moduleResources: Partial<Record<string, ResourceId[]>> = {
  employees: ["employees"],
  departments: ["departments", "shifts"],
  inventory: ["glass_products"],
  loading: ["car", "car_items"],
  waiting: ["waiting_cars", "waiting_car_items"],
  history: ["new_storage", "new_storage_items"],
  storage: ["storage_locations", "product_storage"],
  doctor: ["doctor"],
  announcements: ["orders"],
  instructions: ["orders"],
  salaries: ["salary_details", "salary_items", "penalties"],
  holidays: ["holidays"],
  reports: [
    "employees",
    "glass_products",
    "car",
    "new_storage",
    "salary_details",
  ],
  activity: ["web_admin_audit_log"],
};

export function getResourceTitle(resourceId: ResourceId, moduleId: string) {
  if (moduleId === "instructions" && resourceId === "orders") {
    return "تعليمات الشركة";
  }
  return resources[resourceId].title;
}

export function getResourcePermission(
  resource: ResourceDefinition,
  action: "view" | "create" | "edit" | "delete",
) {
  switch (action) {
    case "view":
      return resource.viewPermission;
    case "create":
      return resource.createPermission;
    case "edit":
      return resource.editPermission;
    case "delete":
      return resource.deletePermission;
  }
}
