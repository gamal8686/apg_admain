import type { DataRecord } from "@/components/data-grid";
import { getSupabaseBrowserClient } from "@/features/permissions/data/supabase-browser";
import type { ModuleId } from "@/lib/navigation";
import type { EditorField } from "./record-editor";
import { resources, type ResourceId } from "./resources";

export type ResourcePage = {
  rows: DataRecord[];
  total: number;
};

export type CarLoadItemInput = {
  productId: string;
  palletCount: number;
  looseBottles: number;
  qualityMl: number;
};

export type CarLoadInput = {
  orderNumber: number;
  companyName: string;
  address: string;
  notes: string;
  items: CarLoadItemInput[];
};

export async function loadResourceEditorFields(
  resourceId: ResourceId,
): Promise<EditorField[]> {
  const fields = resources[resourceId].fields;
  if (!fields) return [];

  const supabase = getSupabaseBrowserClient();
  const optionsByField: Record<string, { value: string; label: string }[]> = {};
  const loadDepartments = async () => {
    const { data, error } = await supabase.from("departments").select("id,name").order("name");
    if (error) throw databaseError(error);
    optionsByField.department_id = data.map((row) => ({
      value: String(row.id),
      label: row.name,
    }));
  };
  const loadShifts = async () => {
    const { data, error } = await supabase.from("shifts").select("id,name").order("name");
    if (error) throw databaseError(error);
    optionsByField.shift_id = data.map((row) => ({
      value: String(row.id),
      label: row.name,
    }));
  };
  const loadEmployees = async () => {
    const { data, error } = await supabase
      .from("employees")
      .select("id,name,employee_number")
      .order("name");
    if (error) throw databaseError(error);
    optionsByField.employee_id = data.map((row) => ({
      value: String(row.id),
      label: [row.employee_number, row.name].filter(Boolean).join(" · ") || String(row.id),
    }));
  };

  switch (resourceId) {
    case "employees":
      await Promise.all([loadDepartments(), loadShifts()]);
      break;
    case "product_storage": {
      const [products, locations] = await Promise.all([
        supabase.from("glass_products").select("id,name").order("name"),
        supabase.from("storage_locations").select("id,name").order("name"),
      ]);
      if (products.error) throw databaseError(products.error);
      if (locations.error) throw databaseError(locations.error);
      optionsByField.product_id = products.data.map((row) => ({
        value: row.id,
        label: row.name,
      }));
      optionsByField.location_id = locations.data.map((row) => ({
        value: String(row.id),
        label: row.name,
      }));
      break;
    }
    case "orders":
      await Promise.all([loadDepartments(), loadShifts(), loadEmployees()]);
      break;
    case "holidays":
    case "penalties":
      await loadEmployees();
      break;
    default:
      break;
  }

  return fields.map((field) =>
    optionsByField[field.name]
      ? { ...field, options: optionsByField[field.name] }
      : field,
  );
}

export async function loadResourcePage({
  resourceId,
  moduleId,
  page,
  pageSize,
  search,
  sortColumn,
  sortAscending,
}: {
  resourceId: ResourceId;
  moduleId: ModuleId;
  page: number;
  pageSize: number;
  search: string;
  sortColumn: string;
  sortAscending: boolean;
}): Promise<ResourcePage> {
  const supabase = getSupabaseBrowserClient();
  const resource = resources[resourceId];
  const start = (page - 1) * pageSize;
  if (resourceId === "orders") {
    let orders = supabase.from("orders").select("*", { count: "exact" });
    orders =
      moduleId === "instructions"
        ? orders.neq("target_type", "company")
        : orders.eq("target_type", "company");
    if (search.trim()) {
      orders = orders.ilike("title", `%${search.trim()}%`);
    }
    const { data, error, count } = await orders
      .order(sortColumn || resource.defaultSort, { ascending: sortAscending })
      .range(start, start + pageSize - 1);
    return normalizePage(data, error, count, resource.title);
  }

  let query = supabase
    .from(resource.table)
    .select(resource.selectColumns ?? "*", { count: "exact" });

  if (search.trim()) {
    query = query.ilike(resource.searchColumn, `%${search.trim()}%`);
  }

  const { data, error, count } = await query
    .order(sortColumn || resource.defaultSort, { ascending: sortAscending })
    .range(start, start + pageSize - 1);

  return normalizePage(data, error, count, resource.title);
}

function normalizePage(
  data: readonly object[] | null,
  error: { code?: string; message: string } | null,
  count: number | null,
  title: string,
): ResourcePage {
  if (error) throw databaseError(error);
  if (count === null) {
    throw new Error(`لم تُرجع قاعدة البيانات عدد سجلات ${title}.`);
  }

  const rows = (data ?? []).map((row) => {
    const normalized = Object.fromEntries(Object.entries(row));
    const id = normalized.id;
    if (typeof id !== "string" && typeof id !== "number") {
      throw new Error(`السجل في ${title} لا يحتوي معرّفًا صالحًا.`);
    }
    return { ...normalized, id };
  });
  return { rows, total: count };
}

export async function createCarLoad(input: CarLoadInput) {
  if (!Number.isSafeInteger(input.orderNumber) || input.orderNumber <= 0) {
    throw new Error("رقم الشحنة يجب أن يكون عددًا صحيحًا موجبًا.");
  }
  if (!input.companyName.trim()) {
    throw new Error("اسم الشركة مطلوب.");
  }
  if (!input.items.length) {
    throw new Error("أضف صنفًا واحدًا على الأقل للشحنة.");
  }

  const productIds = input.items.map((item) => item.productId);
  if (
    productIds.some((id) => !id) ||
    new Set(productIds).size !== productIds.length
  ) {
    throw new Error("اختر منتجًا مختلفًا لكل سطر في الشحنة.");
  }

  for (const item of input.items) {
    if (
      !Number.isFinite(item.palletCount) ||
      item.palletCount < 0 ||
      !Number.isInteger(item.looseBottles) ||
      item.looseBottles < 0 ||
      !Number.isFinite(item.qualityMl) ||
      item.qualityMl <= 0 ||
      (item.palletCount === 0 && item.looseBottles === 0)
    ) {
      throw new Error("راجع كمية الطبالي والزجاجات المفردة والسعة لكل صنف.");
    }
  }

  const supabase = getSupabaseBrowserClient();
  const { data: products, error: productError } = await supabase
    .from("glass_products")
    .select("id,name,bottles_per_pallet,bottle_balance")
    .in("id", productIds);
  if (productError) throw databaseError(productError);
  if (!products || products.length !== productIds.length) {
    throw new Error("تعذر التحقق من جميع المنتجات المختارة.");
  }

  const productsById = new Map(products.map((product) => [product.id, product]));
  const rpcItems = input.items.map((item) => {
    const product = productsById.get(item.productId);
    if (!product || !Number.isInteger(product.bottles_per_pallet) || product.bottles_per_pallet <= 0) {
      throw new Error("بيانات عدد الزجاجات بالبالتة غير صالحة لأحد المنتجات.");
    }
    if (item.looseBottles >= product.bottles_per_pallet) {
      throw new Error("الزجاجات المفردة يجب أن تكون أقل من زجاجات البالتة.");
    }

    const quantity = item.palletCount + item.looseBottles / product.bottles_per_pallet;
    const requiredBottles = quantity * product.bottles_per_pallet;
    if ((product.bottle_balance ?? 0) < requiredBottles) {
      throw new Error(`رصيد الزجاجات غير كافٍ للمنتج «${product.name}».`);
    }

    return {
      product_name: product.name,
      quantity,
      quality_ml: item.qualityMl,
      bottles_per_package: product.bottles_per_pallet,
    };
  });

  const { error } = await supabase.rpc("create_car_with_items", {
    p_order_number: input.orderNumber,
    p_company_name: input.companyName.trim(),
    p_address: input.address.trim(),
    p_notes: input.notes.trim(),
    p_created_at: new Date().toISOString(),
    p_items: rpcItems,
  });
  if (error) throw databaseError(error);
}

export async function saveResource({
  resourceId,
  rowId,
  values,
}: {
  resourceId: ResourceId;
  rowId?: DataRecord["id"];
  values: Record<string, string | number | null>;
}) {
  const supabase = getSupabaseBrowserClient();
  const requiredString = (key: string) => {
    const value = values[key];
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error(`الحقل ${key} مطلوب.`);
    }
    return value.trim();
  };
  const nullableString = (key: string) => {
    const value = values[key];
    return typeof value === "string" && value.trim() !== "" ? value.trim() : null;
  };
  const requiredNumber = (key: string) => {
    const value = values[key];
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`الحقل ${key} يجب أن يكون رقمًا صحيحًا.`);
    }
    return value;
  };
  const nullableNumber = (key: string) => {
    const value = values[key];
    if (value === null || value === undefined) return null;
    if (typeof value !== "number" || !Number.isFinite(value)) {
      throw new Error(`الحقل ${key} يجب أن يكون رقمًا صحيحًا.`);
    }
    return value;
  };
  switch (resourceId) {
    case "departments": {
      const payload = { name: requiredString("name") };
      if (rowId === undefined) {
        await write(supabase.from("departments").insert(payload));
      } else {
        await write(
          supabase.from("departments").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "shifts": {
      const payload = {
        name: requiredString("name"),
        text: nullableString("text"),
      };
      if (rowId === undefined) {
        await write(supabase.from("shifts").insert(payload));
      } else {
        await write(
          supabase.from("shifts").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "employees": {
      const payload = {
        employee_number: nullableString("employee_number"),
        name: requiredString("name"),
        department_id: requiredNumber("department_id"),
        shift_id: nullableNumber("shift_id"),
        job_title: nullableString("job_title"),
        phone: nullableString("phone"),
        address: nullableString("address"),
        status: nullableString("status"),
      };
      if (rowId === undefined) {
        await write(supabase.from("employees").insert(payload));
      } else {
        await write(
          supabase.from("employees").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "glass_products": {
      const bottlePrice = nullableNumber("bottle_price");
      if (rowId === undefined && bottlePrice === null) {
        throw new Error(
          "أدخل سعر الزجاجة عند إنشاء المنتج؛ لم يتم افتراض سعر أو استخدام قيمة افتراضية.",
        );
      }
      const payload = {
        name: requiredString("name"),
        glass_type: requiredString("glass_type"),
        rows_per_pallet: requiredNumber("rows_per_pallet"),
        bottles_per_pallet: requiredNumber("bottles_per_pallet"),
        weight: requiredString("weight"),
        ...(bottlePrice === null ? {} : { bottle_price: bottlePrice }),
      };
      if (rowId === undefined) {
        await write(supabase.from("glass_products").insert(payload));
      } else {
        await write(
          supabase.from("glass_products").update(payload).eq("id", String(rowId)),
        );
      }
      return;
    }
    case "storage_locations": {
      const payload = {
        name: requiredString("name"),
        description: nullableString("description"),
      };
      if (rowId === undefined) {
        await write(supabase.from("storage_locations").insert(payload));
      } else {
        await write(
          supabase.from("storage_locations").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "product_storage": {
      const payload = {
        product_id: requiredString("product_id"),
        location_id: requiredNumber("location_id"),
        note: nullableString("note"),
      };
      if (rowId === undefined) {
        await write(supabase.from("product_storage").insert(payload));
      } else {
        await write(
          supabase.from("product_storage").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "orders": {
      const payload = {
        target_type: requiredString("target_type"),
        title: requiredString("title"),
        text: requiredString("text"),
        content: requiredString("content"),
        department_id: nullableNumber("department_id"),
        shift_id: nullableNumber("shift_id"),
        employee_id: nullableNumber("employee_id"),
        expires_at: nullableString("expires_at"),
      };
      if (rowId === undefined) {
        await write(supabase.from("orders").insert(payload));
      } else {
        await write(
          supabase.from("orders").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "holidays": {
      const payload = {
        employee_id: requiredNumber("employee_id"),
        start_date: requiredString("start_date"),
        end_date: requiredString("end_date"),
        reason: nullableString("reason"),
        type: requiredString("type"),
      };
      if (rowId === undefined) {
        await write(supabase.from("holidays").insert(payload));
      } else {
        await write(
          supabase.from("holidays").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    case "penalties": {
      const payload = {
        employee_id: requiredNumber("employee_id"),
        reason: requiredString("reason"),
        amount: nullableNumber("amount"),
        penalty_date: requiredString("penalty_date"),
        Side: nullableString("Side"),
      };
      if (rowId === undefined) {
        await write(supabase.from("penalties").insert(payload));
      } else {
        await write(
          supabase.from("penalties").update(payload).eq("id", Number(rowId)),
        );
      }
      return;
    }
    default:
      throw new Error("هذا السجل لا يدعم الكتابة المباشرة؛ استخدم الإجراء المخصص.");
  }
}

export async function deleteResource(resourceId: ResourceId, rowId: DataRecord["id"]) {
  const supabase = getSupabaseBrowserClient();
  let result: PromiseLike<{ error: { message: string } | null }>;
  const numericId = typeof rowId === "number" ? rowId : Number(rowId);

  switch (resourceId) {
    case "departments":
      result = supabase.from("departments").delete().eq("id", numericId);
      break;
    case "shifts":
      result = supabase.from("shifts").delete().eq("id", numericId);
      break;
    case "employees":
      result = supabase.from("employees").delete().eq("id", numericId);
      break;
    case "glass_products":
      result = supabase.from("glass_products").delete().eq("id", String(rowId));
      break;
    case "storage_locations":
      result = supabase.from("storage_locations").delete().eq("id", numericId);
      break;
    case "product_storage":
      result = supabase.from("product_storage").delete().eq("id", numericId);
      break;
    case "car":
      result = supabase.from("car").delete().eq("id", numericId);
      break;
    case "orders":
      result = supabase.from("orders").delete().eq("id", numericId);
      break;
    case "holidays":
      result = supabase.from("holidays").delete().eq("id", numericId);
      break;
    case "penalties":
      result = supabase.from("penalties").delete().eq("id", numericId);
      break;
    default:
      throw new Error("لا يدعم هذا النوع الحذف المباشر.");
  }

  const { error } = await result;
  if (error) throw databaseError(error);
}

export async function runCarWorkflow(
  action:
    | "move-to-storage"
    | "move-to-waiting"
    | "return-to-cars"
    | "waiting-to-storage"
    | "delete-waiting",
  id: number,
) {
  const supabase = getSupabaseBrowserClient();
  const result = (() => {
    switch (action) {
      case "move-to-storage":
        return supabase.rpc("move_car_to_new_storage", { p_car_id: id });
      case "move-to-waiting":
        return supabase.rpc("move_car_to_waiting", { p_car_id: id });
      case "return-to-cars":
        return supabase.rpc("return_waiting_car_to_car", { p_waiting_car_id: id });
      case "waiting-to-storage":
        return supabase.rpc("move_waiting_car_to_new_storage", { p_waiting_car_id: id });
      case "delete-waiting":
        return supabase.rpc("delete_waiting_car", { p_waiting_car_id: id });
    }
  })();

  const { error } = await result;
  if (error) throw databaseError(error);
}

export async function linkEmployeeAccount(employeeId: number, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("أدخل بريدًا إلكترونيًا صالحًا لحساب Auth.");
  }
  const { error } = await getSupabaseBrowserClient().rpc(
    "web_link_employee_by_email",
    { p_employee_id: employeeId, p_email: normalizedEmail },
  );
  if (error) throw databaseError(error);
}

export async function setHolidayStatus(holidayId: number, status: string) {
  const normalizedStatus = status.trim();
  if (!normalizedStatus || normalizedStatus.length > 80) {
    throw new Error("أدخل حالة إجازة من 1 إلى 80 حرفًا.");
  }
  const { error } = await getSupabaseBrowserClient().rpc("web_set_holiday_status", {
    p_holiday_id: holidayId,
    p_status: normalizedStatus,
  });
  if (error) throw databaseError(error);
}

export function permissionForWorkflow(
  action: Parameters<typeof runCarWorkflow>[0],
) {
  switch (action) {
    case "move-to-storage":
    case "waiting-to-storage":
      return "storage.create";
    case "move-to-waiting":
    case "delete-waiting":
      return "waiting.manage";
    case "return-to-cars":
      return "loading.edit";
  }
}

function databaseError(error: { code?: string; message: string }) {
  if (error.code === "42501") {
    return new Error("رفضت قاعدة البيانات العملية بسبب الصلاحيات أو سياسات RLS.");
  }
  return new Error(error.message);
}

async function write<T extends { error: { code?: string; message: string } | null }>(
  operation: PromiseLike<T>,
) {
  const { error } = await operation;
  if (error) throw databaseError(error);
}
