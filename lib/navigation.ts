import {
  Activity,
  Archive,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CarFront,
  CalendarDays,
  ClipboardList,
  FileBarChart,
  FileClock,
  History,
  Megaphone,
  Package,
  Settings2,
  ShieldCheck,
  Stethoscope,
  Warehouse,
  type LucideIcon,
} from "lucide-react";

export type ModuleId =
  | "overview"
  | "employees"
  | "departments"
  | "inventory"
  | "loading"
  | "waiting"
  | "history"
  | "storage"
  | "doctor"
  | "announcements"
  | "instructions"
  | "salaries"
  | "permissions"
  | "settings"
  | "holidays"
  | "reports"
  | "activity";

export type DashboardModule = {
  id: ModuleId;
  label: string;
  icon: LucideIcon;
  group: "main" | "operations" | "management";
};

export const dashboardModules: DashboardModule[] = [
  { id: "overview", label: "الرئيسية", icon: Activity, group: "main" },
  { id: "employees", label: "إدارة الموظفين", icon: BriefcaseBusiness, group: "management" },
  { id: "departments", label: "الأقسام", icon: Building2, group: "management" },
  { id: "inventory", label: "المنتجات والمخزون", icon: Package, group: "operations" },
  { id: "loading", label: "تحميل السيارات", icon: CarFront, group: "operations" },
  { id: "waiting", label: "سيارات الانتظار", icon: ClipboardList, group: "operations" },
  { id: "history", label: "سجل التحميل", icon: FileClock, group: "operations" },
  { id: "storage", label: "إدارة المخازن", icon: Warehouse, group: "operations" },
  { id: "doctor", label: "لوحة الطبيب", icon: Stethoscope, group: "management" },
  { id: "announcements", label: "إعلانات الشركة", icon: Megaphone, group: "management" },
  { id: "instructions", label: "تعليمات الشركة", icon: Archive, group: "management" },
  { id: "salaries", label: "إدارة الرواتب", icon: Banknote, group: "management" },
  { id: "holidays", label: "الإجازات", icon: CalendarDays, group: "management" },
  { id: "permissions", label: "المستخدمون والصلاحيات", icon: ShieldCheck, group: "management" },
  { id: "reports", label: "التقارير", icon: FileBarChart, group: "management" },
  { id: "activity", label: "سجل النشاط", icon: History, group: "management" },
  { id: "settings", label: "إعدادات النظام", icon: Settings2, group: "management" },
];
