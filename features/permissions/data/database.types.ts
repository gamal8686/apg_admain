import type { Database as SupabaseDatabase } from "@/types/database.types";

export type Database = SupabaseDatabase;
export type AdminPositionRow =
  Database["public"]["Tables"]["admin_positions"]["Row"];
export type EmployeePositionRow =
  Database["public"]["Tables"]["employee_positions"]["Row"];
export type SystemAdminRow =
  Database["public"]["Tables"]["system_admins"]["Row"];
export type EmployeeRow = Database["public"]["Tables"]["employees"]["Row"];
export type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];
