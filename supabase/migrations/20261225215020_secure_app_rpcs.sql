DO $$
DECLARE
  v_policy record;
BEGIN
  FOR v_policy IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = ANY (ARRAY[
        'admin_positions', 'car', 'car_items', 'companies', 'departments',
        'doctor', 'employee_positions', 'employees', 'glass_products',
        'holidays', 'inventory_transactions', 'new_storage',
        'new_storage_items', 'orders', 'penalties', 'product_inventory',
        'product_storage', 'salary_details', 'salary_items', 'shifts',
        'storage_locations', 'system_admins', 'waiting_car_items',
        'waiting_cars', 'admin_position_permissions',
        'web_permission_catalog', 'web_employee_position_status',
        'web_admin_audit_log', 'web_system_admins'
      ])
  LOOP
    EXECUTE format(
      'DROP POLICY %I ON %I.%I',
      v_policy.policyname,
      v_policy.schemaname,
      v_policy.tablename
    );
  END LOOP;
END;
$$;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM PUBLIC, anon, authenticated;

ALTER TABLE public.admin_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.car ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.car_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employee_positions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.glass_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.new_storage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.new_storage_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_storage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salary_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.storage_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waiting_car_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.waiting_cars ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON public.companies, public.departments, public.shifts,
  public.glass_products, public.product_storage, public.storage_locations,
  public.car, public.car_items, public.waiting_cars, public.waiting_car_items,
  public.new_storage, public.new_storage_items, public.orders,
  public.employees, public.doctor, public.salary_details, public.salary_items,
  public.penalties, public.holidays, public.product_inventory,
  public.inventory_transactions, public.system_admins,
  public.admin_positions, public.employee_positions,
  public.admin_position_permissions, public.web_permission_catalog,
  public.web_employee_position_status, public.web_admin_audit_log,
  public.web_system_admins
TO authenticated;

GRANT INSERT (employee_number, name, phone, address, department_id, shift_id,
  job_title, national_id, image, user_id)
ON public.employees TO authenticated;
GRANT UPDATE (employee_number, name, phone, address, department_id, shift_id,
  job_title, national_id, image, status)
ON public.employees TO authenticated;
GRANT DELETE ON public.employees TO authenticated;

GRANT INSERT, UPDATE, DELETE ON public.departments, public.shifts TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.glass_products TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.storage_locations TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_storage TO authenticated;
GRANT DELETE ON public.car TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT INSERT (employee_id, start_date, end_date, reason, type)
ON public.holidays TO authenticated;
GRANT UPDATE (employee_id, start_date, end_date, reason, type)
ON public.holidays TO authenticated;
GRANT DELETE ON public.holidays TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.penalties TO authenticated;

GRANT INSERT, UPDATE, DELETE ON public.admin_positions TO authenticated;
GRANT INSERT, DELETE ON public.employee_positions TO authenticated;
GRANT INSERT, UPDATE ON public.web_employee_position_status TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.admin_position_permissions TO authenticated;
GRANT INSERT, UPDATE ON public.web_permission_catalog TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

CREATE POLICY companies_read_authenticated
ON public.companies FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY departments_read_authenticated
ON public.departments FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);
CREATE POLICY departments_insert_authorized
ON public.departments FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('departments.create'));
CREATE POLICY departments_update_authorized
ON public.departments FOR UPDATE TO authenticated
USING (apg_private.has_permission('departments.edit'))
WITH CHECK (apg_private.has_permission('departments.edit'));
CREATE POLICY departments_delete_authorized
ON public.departments FOR DELETE TO authenticated
USING (apg_private.has_permission('departments.delete'));

CREATE POLICY shifts_read_authenticated
ON public.shifts FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);
CREATE POLICY shifts_insert_authorized
ON public.shifts FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('departments.create'));
CREATE POLICY shifts_update_authorized
ON public.shifts FOR UPDATE TO authenticated
USING (apg_private.has_permission('departments.edit'))
WITH CHECK (apg_private.has_permission('departments.edit'));
CREATE POLICY shifts_delete_authorized
ON public.shifts FOR DELETE TO authenticated
USING (apg_private.has_permission('departments.delete'));

CREATE POLICY employees_read_authorized
ON public.employees FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR apg_private.has_permission('employees.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY employees_insert_authorized
ON public.employees FOR INSERT TO authenticated
WITH CHECK (
  role IS NULL
  AND (
    user_id = auth.uid()
    OR (
      user_id IS NULL
      AND apg_private.has_permission('employees.create')
    )
  )
);
CREATE POLICY employees_update_authorized
ON public.employees FOR UPDATE TO authenticated
USING (
  user_id = auth.uid()
  OR apg_private.has_permission('employees.edit')
)
WITH CHECK (
  user_id = auth.uid()
  OR apg_private.has_permission('employees.edit')
);
CREATE POLICY employees_delete_authorized
ON public.employees FOR DELETE TO authenticated
USING (apg_private.has_permission('employees.delete'));

CREATE POLICY doctor_read_authorized
ON public.doctor FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR apg_private.has_permission('doctor.view')
);

CREATE POLICY glass_products_read_authenticated
ON public.glass_products FOR SELECT TO authenticated
USING (
  apg_private.has_permission('inventory.view')
  OR apg_private.has_permission('loading.create')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY glass_products_insert_authorized
ON public.glass_products FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('inventory.create'));
CREATE POLICY glass_products_update_authorized
ON public.glass_products FOR UPDATE TO authenticated
USING (apg_private.has_permission('inventory.edit'))
WITH CHECK (apg_private.has_permission('inventory.edit'));
CREATE POLICY glass_products_delete_authorized
ON public.glass_products FOR DELETE TO authenticated
USING (apg_private.has_permission('inventory.delete'));

CREATE POLICY product_storage_read_authenticated
ON public.product_storage FOR SELECT TO authenticated
USING (
  apg_private.has_permission('storage.view')
  OR apg_private.has_permission('storage.create')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY product_storage_insert_authorized
ON public.product_storage FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('storage.create'));
CREATE POLICY product_storage_update_authorized
ON public.product_storage FOR UPDATE TO authenticated
USING (apg_private.has_permission('storage.edit'))
WITH CHECK (apg_private.has_permission('storage.edit'));
CREATE POLICY product_storage_delete_authorized
ON public.product_storage FOR DELETE TO authenticated
USING (apg_private.has_permission('storage.delete'));

CREATE POLICY storage_locations_read_authenticated
ON public.storage_locations FOR SELECT TO authenticated
USING (
  apg_private.has_permission('storage.view')
  OR apg_private.has_permission('storage.create')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY storage_locations_insert_authorized
ON public.storage_locations FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('storage.create'));
CREATE POLICY storage_locations_update_authorized
ON public.storage_locations FOR UPDATE TO authenticated
USING (apg_private.has_permission('storage.edit'))
WITH CHECK (apg_private.has_permission('storage.edit'));
CREATE POLICY storage_locations_delete_authorized
ON public.storage_locations FOR DELETE TO authenticated
USING (apg_private.has_permission('storage.delete'));

CREATE POLICY car_read_authenticated
ON public.car FOR SELECT TO authenticated
USING (
  apg_private.has_permission('loading.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY car_delete_authorized
ON public.car FOR DELETE TO authenticated
USING (apg_private.has_permission('loading.delete'));

CREATE POLICY car_items_read_authenticated
ON public.car_items FOR SELECT TO authenticated
USING (
  apg_private.has_permission('loading.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);

CREATE POLICY waiting_cars_read_authenticated
ON public.waiting_cars FOR SELECT TO authenticated
USING (
  apg_private.has_permission('waiting.view')
  OR apg_private.has_permission('waiting.manage')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY waiting_car_items_read_authenticated
ON public.waiting_car_items FOR SELECT TO authenticated
USING (
  apg_private.has_permission('waiting.view')
  OR apg_private.has_permission('waiting.manage')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY new_storage_read_authenticated
ON public.new_storage FOR SELECT TO authenticated
USING (
  apg_private.has_permission('history.view')
  OR apg_private.has_permission('storage.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY new_storage_items_read_authenticated
ON public.new_storage_items FOR SELECT TO authenticated
USING (
  apg_private.has_permission('history.view')
  OR apg_private.has_permission('storage.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);

CREATE POLICY orders_read_authorized
ON public.orders FOR SELECT TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR apg_private.has_permission('announcements.view')
  OR apg_private.has_permission('instructions.view')
  OR (
    (expires_at IS NULL OR expires_at > now())
    AND EXISTS (
      SELECT 1 FROM public.employees e
      WHERE e.user_id = auth.uid()
        AND (
          target_type = 'company'
          OR (
            target_type = 'department'
            AND department_id = e.department_id
            AND (orders.shift_id IS NULL OR orders.shift_id = e.shift_id)
          )
          OR (target_type = 'shift' AND orders.shift_id = e.shift_id)
          OR (target_type = 'employee' AND employee_id = e.id)
        )
    )
  )
);
CREATE POLICY orders_insert_authorized
ON public.orders FOR INSERT TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR (
    target_type = 'company'
    AND apg_private.has_permission('announcements.create')
  )
  OR (
    target_type <> 'company'
    AND (
      apg_private.has_permission('instructions.create')
      OR apg_private.has_permission('announcements.create')
    )
  )
);
CREATE POLICY orders_update_authorized
ON public.orders FOR UPDATE TO authenticated
USING (
  (target_type = 'company' AND apg_private.has_permission('announcements.edit'))
  OR (target_type <> 'company' AND apg_private.has_permission('instructions.edit'))
)
WITH CHECK (
  (target_type = 'company' AND apg_private.has_permission('announcements.edit'))
  OR (target_type <> 'company' AND apg_private.has_permission('instructions.edit'))
);
CREATE POLICY orders_delete_authorized
ON public.orders FOR DELETE TO authenticated
USING (
  (target_type = 'company' AND apg_private.has_permission('announcements.delete'))
  OR (target_type <> 'company' AND apg_private.has_permission('instructions.delete'))
);

CREATE POLICY salary_details_read_authorized
ON public.salary_details FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = salary_details.employee_id AND e.user_id = auth.uid()
  )
);
CREATE POLICY salary_items_read_authorized
ON public.salary_items FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = salary_items.employee_id AND e.user_id = auth.uid()
  )
);
CREATE POLICY penalties_read_authorized
ON public.penalties FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = penalties.employee_id AND e.user_id = auth.uid()
  )
);
CREATE POLICY penalties_insert_authorized
ON public.penalties FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('salaries.create'));
CREATE POLICY penalties_update_authorized
ON public.penalties FOR UPDATE TO authenticated
USING (apg_private.has_permission('salaries.edit'))
WITH CHECK (apg_private.has_permission('salaries.edit'));
CREATE POLICY penalties_delete_authorized
ON public.penalties FOR DELETE TO authenticated
USING (apg_private.has_permission('salaries.delete'));

CREATE POLICY doctor_inventory_summary_read
ON public.product_inventory FOR SELECT TO authenticated
USING (
  apg_private.has_permission('inventory.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);
CREATE POLICY inventory_transactions_read_authorized
ON public.inventory_transactions FOR SELECT TO authenticated
USING (
  apg_private.has_permission('inventory.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
);

CREATE POLICY holidays_read_authorized
ON public.holidays FOR SELECT TO authenticated
USING (
  apg_private.has_permission('holidays.view')
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = holidays.employee_id AND e.user_id = auth.uid()
  )
);
CREATE POLICY holidays_insert_authorized
ON public.holidays FOR INSERT TO authenticated
WITH CHECK (
  (
    apg_private.has_permission('holidays.create')
    OR apg_private.has_permission('holidays.approve')
  )
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = holidays.employee_id AND e.user_id = auth.uid()
  )
);
CREATE POLICY holidays_update_authorized
ON public.holidays FOR UPDATE TO authenticated
USING (apg_private.has_permission('holidays.edit'))
WITH CHECK (apg_private.has_permission('holidays.edit'));
CREATE POLICY holidays_delete_authorized
ON public.holidays FOR DELETE TO authenticated
USING (apg_private.has_permission('holidays.delete'));

CREATE POLICY system_admins_read_self
ON public.system_admins FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY admin_positions_read_authorized
ON public.admin_positions FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.positions')
  OR apg_private.has_permission('permissions.assignments')
);
CREATE POLICY admin_positions_insert_authorized
ON public.admin_positions FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('permissions.positions'));
CREATE POLICY admin_positions_update_authorized
ON public.admin_positions FOR UPDATE TO authenticated
USING (apg_private.has_permission('permissions.positions'))
WITH CHECK (apg_private.has_permission('permissions.positions'));
CREATE POLICY admin_positions_delete_authorized
ON public.admin_positions FOR DELETE TO authenticated
USING (apg_private.has_permission('permissions.positions'));

CREATE POLICY employee_positions_read_authorized
ON public.employee_positions FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.positions')
  OR apg_private.has_permission('permissions.assignments')
);
CREATE POLICY employee_positions_insert_authorized
ON public.employee_positions FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('permissions.assignments'));
CREATE POLICY employee_positions_delete_authorized
ON public.employee_positions FOR DELETE TO authenticated
USING (apg_private.has_permission('permissions.assignments'));

CREATE POLICY permission_catalog_read_authorized
ON public.web_permission_catalog FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.positions')
);
CREATE POLICY permission_catalog_insert_authorized
ON public.web_permission_catalog FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('permissions.positions'));
CREATE POLICY permission_catalog_update_authorized
ON public.web_permission_catalog FOR UPDATE TO authenticated
USING (apg_private.has_permission('permissions.positions'))
WITH CHECK (apg_private.has_permission('permissions.positions'));

CREATE POLICY position_permissions_read_authorized
ON public.admin_position_permissions FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.positions')
);
CREATE POLICY position_permissions_insert_authorized
ON public.admin_position_permissions FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('permissions.positions'));
CREATE POLICY position_permissions_delete_authorized
ON public.admin_position_permissions FOR DELETE TO authenticated
USING (apg_private.has_permission('permissions.positions'));

CREATE POLICY position_status_read_authorized
ON public.web_employee_position_status FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.positions')
  OR apg_private.has_permission('permissions.assignments')
);
CREATE POLICY position_status_insert_authorized
ON public.web_employee_position_status FOR INSERT TO authenticated
WITH CHECK (apg_private.has_permission('permissions.assignments'));
CREATE POLICY position_status_update_authorized
ON public.web_employee_position_status FOR UPDATE TO authenticated
USING (apg_private.has_permission('permissions.assignments'))
WITH CHECK (apg_private.has_permission('permissions.assignments'));

CREATE POLICY web_system_admins_read_self
ON public.web_system_admins FOR SELECT TO authenticated
USING (user_id = auth.uid());
CREATE POLICY admin_audit_read_authorized
ON public.web_admin_audit_log FOR SELECT TO authenticated
USING (
  apg_private.is_system_admin()
  OR apg_private.has_permission('permissions.audit')
);

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'departments', 'shifts', 'employees', 'glass_products',
    'product_storage', 'storage_locations', 'car', 'car_items',
    'waiting_cars', 'waiting_car_items', 'new_storage',
    'new_storage_items', 'orders', 'salary_details', 'salary_items',
    'penalties', 'product_inventory', 'inventory_transactions',
    'holidays', 'system_admins', 'admin_positions',
    'employee_positions', 'admin_position_permissions',
    'web_permission_catalog', 'web_employee_position_status',
    'web_admin_audit_log', 'web_system_admins'
  ]
  LOOP
    EXECUTE format(
      'ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',
      v_table
    );
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_car_with_items(
  p_order_number bigint,
  p_company_name text,
  p_address text,
  p_notes text,
  p_created_at timestamp with time zone,
  p_items jsonb
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO pg_catalog, public
AS $function$
DECLARE
    v_car_id bigint;
    v_item jsonb;
    v_product_name text;
    v_quantity numeric;
    v_quality_ml numeric;
    v_bottles_per_package integer;
    v_bottles_per_pallet integer;
    v_required_bottles numeric;
    v_available_bottles numeric;
    v_product_id uuid;
    v_pallet_count numeric := 0;
    v_quantity_ml numeric := 0;
BEGIN
    PERFORM apg_private.require_permission('loading.create');

    IF jsonb_typeof(p_items) <> 'array'
       OR jsonb_array_length(p_items) = 0 THEN
        RAISE EXCEPTION 'يجب إضافة صنف واحد على الأقل';
    END IF;

    FOR v_item IN
        SELECT value FROM jsonb_array_elements(p_items)
    LOOP
        v_product_name := btrim(v_item->>'product_name');
        v_quantity := (v_item->>'quantity')::numeric;
        v_quality_ml := (v_item->>'quality_ml')::numeric;
        v_bottles_per_package :=
            (v_item->>'bottles_per_package')::integer;

        IF v_product_name IS NULL OR v_product_name = ''
           OR v_quantity IS NULL OR v_quantity <= 0
           OR v_quality_ml IS NULL OR v_quality_ml <= 0
           OR v_bottles_per_package IS NULL
           OR v_bottles_per_package <= 0 THEN
            RAISE EXCEPTION 'بيانات الصنف أو الكمية غير صحيحة';
        END IF;

        SELECT id, bottle_balance, bottles_per_pallet
        INTO v_product_id, v_available_bottles, v_bottles_per_pallet
        FROM public.glass_products
        WHERE lower(btrim(name)) = lower(v_product_name)
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'الصنف % غير موجود في المخزن', v_product_name;
        END IF;

        IF v_bottles_per_pallet IS NULL OR v_bottles_per_pallet <= 0 THEN
            RAISE EXCEPTION 'عدد الزجاجات في البالتة غير صحيح للصنف %', v_product_name;
        END IF;

        v_required_bottles := v_quantity * v_bottles_per_pallet;
        IF COALESCE(v_available_bottles, 0) < v_required_bottles THEN
            RAISE EXCEPTION
                'رصيد الصنف % غير كافٍ. المتاح: % زجاجة، المطلوب: % زجاجة، العجز: % زجاجة',
                v_product_name,
                COALESCE(v_available_bottles, 0),
                v_required_bottles,
                v_required_bottles - COALESCE(v_available_bottles, 0);
        END IF;
    END LOOP;

    SELECT
        COALESCE(SUM((value->>'quantity')::numeric), 0),
        COALESCE(
            SUM(
                (value->>'quantity')::numeric *
                (value->>'quality_ml')::numeric
            ),
            0
        )
    INTO v_pallet_count, v_quantity_ml
    FROM jsonb_array_elements(p_items);

    INSERT INTO public.car (
        order_number, company_name, address, notes, created_at,
        pallet_count, quantity_ml
    )
    VALUES (
        p_order_number, p_company_name, p_address, p_notes,
        COALESCE(p_created_at, now()), v_pallet_count, v_quantity_ml::text
    )
    RETURNING id INTO v_car_id;

    FOR v_item IN
        SELECT value FROM jsonb_array_elements(p_items)
    LOOP
        v_product_name := btrim(v_item->>'product_name');
        v_quantity := (v_item->>'quantity')::numeric;
        v_quality_ml := (v_item->>'quality_ml')::numeric;
        v_bottles_per_package :=
            (v_item->>'bottles_per_package')::integer;

        SELECT id INTO v_product_id
        FROM public.glass_products
        WHERE lower(btrim(name)) = lower(v_product_name)
        FOR UPDATE;

        INSERT INTO public.car_items (
            car_id, product_name, quantity, quality_ml, bottles_per_package
        )
        VALUES (
            v_car_id, v_product_name, v_quantity, v_quality_ml,
            v_bottles_per_package
        );

        UPDATE public.glass_products
        SET pallet_balance = pallet_balance - v_quantity,
            updated_at = now()
        WHERE id = v_product_id;
    END LOOP;

    RETURN v_car_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.move_car_to_new_storage(p_car_id bigint)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_car record;
    v_storage_id bigint;
BEGIN
    PERFORM apg_private.require_permission('storage.create');

    SELECT * INTO v_car
    FROM public.car
    WHERE id = p_car_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'السيارة غير موجودة أو تم نقلها بالفعل';
    END IF;

    INSERT INTO public.new_storage (
        source_car_id, company_name, pallet_count, quantity_ml, address,
        notes, order_number, created_at, loaded_at, status
    )
    VALUES (
        v_car.id, v_car.company_name, v_car.pallet_count, v_car.quantity_ml,
        v_car.address, v_car.notes, v_car.order_number, v_car.created_at,
        NOW(), 'loaded'
    )
    RETURNING id INTO v_storage_id;

    INSERT INTO public.new_storage_items (
        source_item_id, storage_id, product_name, quantity, quality_ml,
        created_at, bottles_per_package
    )
    SELECT id, v_storage_id, product_name, quantity, quality_ml,
           created_at, bottles_per_package
    FROM public.car_items
    WHERE car_id = p_car_id;

    DELETE FROM public.car_items WHERE car_id = p_car_id;
    DELETE FROM public.car WHERE id = p_car_id;

    RETURN v_storage_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.move_car_to_waiting(p_car_id bigint)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_car record;
    v_waiting_id bigint;
BEGIN
    PERFORM apg_private.require_permission('waiting.manage');

    SELECT * INTO v_car
    FROM public.car
    WHERE id = p_car_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'السيارة غير موجودة أو غير متاحة للنقل';
    END IF;

    INSERT INTO public.waiting_cars (
        source_car_id, company_name, pallet_count, quantity_ml, address,
        notes, order_number, created_at, status
    )
    VALUES (
        v_car.id, v_car.company_name, v_car.pallet_count, v_car.quantity_ml,
        v_car.address, v_car.notes, v_car.order_number, v_car.created_at,
        'waiting'
    )
    RETURNING id INTO v_waiting_id;

    INSERT INTO public.waiting_car_items (
        source_item_id, waiting_car_id, product_name, quantity, quality_ml,
        created_at, bottles_per_package
    )
    SELECT id, v_waiting_id, product_name, quantity, quality_ml,
           created_at, bottles_per_package
    FROM public.car_items
    WHERE car_id = p_car_id;

    DELETE FROM public.car_items WHERE car_id = p_car_id;
    DELETE FROM public.car WHERE id = p_car_id;

    RETURN v_waiting_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.delete_waiting_car(p_waiting_car_id bigint)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_item record;
    v_product_id uuid;
BEGIN
    PERFORM apg_private.require_permission('waiting.manage');

    PERFORM 1
    FROM public.waiting_cars
    WHERE id = p_waiting_car_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'السيارة غير موجودة في الانتظار';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM public.waiting_car_items
        WHERE waiting_car_id = p_waiting_car_id
    ) THEN
        RAISE EXCEPTION 'لا توجد أصناف مرتبطة بالسيارة';
    END IF;

    FOR v_item IN
        SELECT lower(btrim(product_name)) AS product_name,
               SUM(quantity) AS total_quantity
        FROM public.waiting_car_items
        WHERE waiting_car_id = p_waiting_car_id
        GROUP BY lower(btrim(product_name))
    LOOP
        SELECT id INTO v_product_id
        FROM public.glass_products
        WHERE lower(btrim(name)) = v_item.product_name
        FOR UPDATE;

        IF NOT FOUND THEN
            RAISE EXCEPTION 'الصنف % غير موجود في المخزن',
                v_item.product_name;
        END IF;

        UPDATE public.glass_products
        SET pallet_balance =
                COALESCE(pallet_balance, 0) +
                COALESCE(v_item.total_quantity, 0),
            updated_at = now()
        WHERE id = v_product_id;
    END LOOP;

    DELETE FROM public.waiting_car_items
    WHERE waiting_car_id = p_waiting_car_id;
    DELETE FROM public.waiting_cars
    WHERE id = p_waiting_car_id;

    RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.move_waiting_car_to_new_storage(
  p_waiting_car_id bigint
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_car record;
    v_storage_id bigint;
BEGIN
    PERFORM apg_private.require_permission('storage.create');

    SELECT * INTO v_car
    FROM public.waiting_cars
    WHERE id = p_waiting_car_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'السيارة غير موجودة أو تم نقلها بالفعل';
    END IF;

    INSERT INTO public.new_storage (
        source_car_id, company_name, pallet_count, quantity_ml, address,
        notes, order_number, created_at, loaded_at, status
    )
    VALUES (
        v_car.source_car_id, v_car.company_name, v_car.pallet_count,
        v_car.quantity_ml, v_car.address, v_car.notes, v_car.order_number,
        v_car.created_at, NOW(), 'loaded'
    )
    RETURNING id INTO v_storage_id;

    INSERT INTO public.new_storage_items (
        source_item_id, storage_id, product_name, quantity, quality_ml,
        created_at, bottles_per_package
    )
    SELECT source_item_id, v_storage_id, product_name, quantity, quality_ml,
           created_at, bottles_per_package
    FROM public.waiting_car_items
    WHERE waiting_car_id = p_waiting_car_id;

    DELETE FROM public.waiting_car_items
    WHERE waiting_car_id = p_waiting_car_id;
    DELETE FROM public.waiting_cars
    WHERE id = p_waiting_car_id;

    RETURN v_storage_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.return_waiting_car_to_car(
  p_waiting_car_id bigint
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    v_car record;
    v_car_id bigint;
BEGIN
    PERFORM apg_private.require_permission('loading.edit');

    SELECT * INTO v_car
    FROM public.waiting_cars
    WHERE id = p_waiting_car_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Waiting car not found';
    END IF;

    INSERT INTO public.car (
        company_name, pallet_count, quantity_ml, address, notes,
        order_number, created_at, status
    )
    VALUES (
        v_car.company_name, v_car.pallet_count, v_car.quantity_ml,
        v_car.address, v_car.notes, v_car.order_number, v_car.created_at,
        'waiting'
    )
    RETURNING id INTO v_car_id;

    INSERT INTO public.car_items (
        car_id, product_name, quantity, quality_ml, created_at,
        bottles_per_package
    )
    SELECT v_car_id, product_name, quantity, quality_ml, created_at,
           bottles_per_package
    FROM public.waiting_car_items
    WHERE waiting_car_id = p_waiting_car_id;

    DELETE FROM public.waiting_cars
    WHERE id = p_waiting_car_id;

    RETURN v_car_id;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_salary_item_types()
RETURNS TABLE(column_name text, item_type text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO pg_catalog
AS $function$
    SELECT a.attname::text AS column_name,
           COALESCE(col_description(a.attrelid, a.attnum), 'neutral')::text
             AS item_type
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE apg_private.has_permission('salaries.view')
      AND n.nspname = 'public'
      AND c.relname = 'salary_items'
      AND a.attnum > 0
      AND NOT a.attisdropped
      AND a.attname NOT IN ('id', 'employee_id', 'employee_name')
      AND a.atttypid IN (
        'int2'::regtype, 'int4'::regtype, 'int8'::regtype, 'numeric'::regtype,
        'float4'::regtype, 'float8'::regtype
      );
$function$;

CREATE FUNCTION public.web_set_holiday_status(
  p_holiday_id bigint,
  p_status text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO pg_catalog, public, apg_private
AS $function$
BEGIN
  PERFORM apg_private.require_permission('holidays.approve');

  IF p_status IS NULL OR length(btrim(p_status)) NOT BETWEEN 1 AND 80 THEN
    RAISE EXCEPTION 'حالة الإجازة مطلوبة ويجب ألا تتجاوز 80 حرفًا';
  END IF;

  UPDATE public.holidays
  SET status = btrim(p_status)
  WHERE id = p_holiday_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'الإجازة غير موجودة'
      USING ERRCODE = 'P0002';
  END IF;

  RETURN true;
END;
$function$;

ALTER FUNCTION public.create_employee_salary()
  SET search_path TO pg_catalog, public;
ALTER FUNCTION public.sync_salary_item_employee()
  SET search_path TO pg_catalog, public;
ALTER FUNCTION public.update_employee_salary_names()
  SET search_path TO pg_catalog, public;
ALTER FUNCTION public.calculate_glass_product_value()
  SET search_path TO pg_catalog, public;

REVOKE EXECUTE ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.create_car_with_items(
  bigint, text, text, text, timestamp with time zone, jsonb
) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.create_employee_salary() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_waiting_car(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.get_salary_item_types() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.move_car_to_new_storage(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.move_car_to_waiting(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.move_waiting_car_to_new_storage(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.return_waiting_car_to_car(bigint) FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.sync_salary_item_employee() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.update_employee_salary_names() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.calculate_glass_product_value() FROM authenticated;

GRANT EXECUTE ON FUNCTION public.create_car_with_items(
  bigint, text, text, text, timestamp with time zone, jsonb
) TO authenticated;
GRANT EXECUTE ON FUNCTION public.delete_waiting_car(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_salary_item_types() TO authenticated;
GRANT EXECUTE ON FUNCTION public.move_car_to_new_storage(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.move_car_to_waiting(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.move_waiting_car_to_new_storage(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.return_waiting_car_to_car(bigint) TO authenticated;
GRANT EXECUTE ON FUNCTION public.web_set_holiday_status(bigint, text) TO authenticated;
REVOKE EXECUTE ON FUNCTION public.web_set_holiday_status(bigint, text)
  FROM PUBLIC, anon;

DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
REVOKE ALL ON storage.objects FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON storage.objects TO authenticated;

CREATE POLICY apg_employee_image_upload
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'employees'
  AND owner_id = auth.uid()::text
);
CREATE POLICY apg_employee_image_update
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'employees'
  AND (
    owner_id = auth.uid()::text
    OR apg_private.has_permission('employees.edit')
  )
)
WITH CHECK (
  bucket_id = 'employees'
  AND (
    owner_id = auth.uid()::text
    OR apg_private.has_permission('employees.edit')
  )
);
CREATE POLICY apg_employee_image_delete
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'employees'
  AND (
    owner_id = auth.uid()::text
    OR apg_private.has_permission('employees.delete')
  )
);
CREATE POLICY apg_president_image_upload
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'president-images'
  AND apg_private.has_permission('settings.edit')
  AND owner_id = auth.uid()::text
);
