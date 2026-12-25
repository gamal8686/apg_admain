CREATE SCHEMA apg_private;
REVOKE ALL ON SCHEMA apg_private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA apg_private TO authenticated;

CREATE TABLE public.web_system_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.web_permission_catalog (
  code text PRIMARY KEY CHECK (code ~ '^[a-z][a-z0-9_.-]{2,99}$'),
  label text NOT NULL CHECK (length(btrim(label)) BETWEEN 1 AND 160),
  module_id text NOT NULL CHECK (length(btrim(module_id)) BETWEEN 1 AND 80),
  action text NOT NULL CHECK (action IN ('view', 'create', 'edit', 'delete', 'approve', 'export', 'manage')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admin_position_permissions (
  position_id bigint NOT NULL REFERENCES public.admin_positions(id) ON DELETE RESTRICT,
  permission_code text NOT NULL REFERENCES public.web_permission_catalog(code) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (position_id, permission_code)
);

CREATE TABLE public.web_employee_position_status (
  employee_position_id bigint PRIMARY KEY REFERENCES public.employee_positions(id) ON DELETE CASCADE,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE TABLE public.web_admin_audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS web_admin_audit_log_created_at_idx
  ON public.web_admin_audit_log (created_at DESC);
CREATE INDEX IF NOT EXISTS employee_positions_employee_id_position_id_idx
  ON public.employee_positions (employee_id, position_id);

ALTER TABLE public.web_system_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_permission_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_position_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_employee_position_status ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.web_admin_audit_log ENABLE ROW LEVEL SECURITY;

INSERT INTO public.web_permission_catalog (code, label, module_id, action)
VALUES
  ('overview.view', 'مشاهدة الرئيسية', 'overview', 'view'),
  ('employees.view', 'مشاهدة الموظفين', 'employees', 'view'),
  ('employees.create', 'إضافة موظف', 'employees', 'create'),
  ('employees.edit', 'تعديل موظف', 'employees', 'edit'),
  ('employees.delete', 'حذف موظف', 'employees', 'delete'),
  ('employees.approve', 'ربط حساب موظف', 'employees', 'approve'),
  ('departments.view', 'مشاهدة الأقسام والورديات', 'departments', 'view'),
  ('departments.create', 'إضافة قسم أو وردية', 'departments', 'create'),
  ('departments.edit', 'تعديل قسم أو وردية', 'departments', 'edit'),
  ('departments.delete', 'حذف قسم أو وردية', 'departments', 'delete'),
  ('inventory.view', 'مشاهدة المنتجات والمخزون', 'inventory', 'view'),
  ('inventory.create', 'إضافة منتج', 'inventory', 'create'),
  ('inventory.edit', 'تعديل منتج أو رصيد', 'inventory', 'edit'),
  ('inventory.delete', 'حذف منتج', 'inventory', 'delete'),
  ('inventory.export', 'تصدير المخزون', 'inventory', 'export'),
  ('loading.view', 'مشاهدة السيارات والتحميل', 'loading', 'view'),
  ('loading.create', 'إنشاء تحميل', 'loading', 'create'),
  ('loading.edit', 'تعديل تحميل', 'loading', 'edit'),
  ('loading.delete', 'إلغاء تحميل', 'loading', 'delete'),
  ('loading.approve', 'اعتماد التحميل', 'loading', 'approve'),
  ('loading.export', 'تصدير سجل التحميل', 'loading', 'export'),
  ('waiting.view', 'مشاهدة سيارات الانتظار', 'waiting', 'view'),
  ('waiting.manage', 'إدارة سيارات الانتظار', 'waiting', 'manage'),
  ('history.view', 'مشاهدة سجل التحميل', 'history', 'view'),
  ('history.export', 'تصدير سجل التحميل', 'history', 'export'),
  ('storage.view', 'مشاهدة المخازن', 'storage', 'view'),
  ('storage.create', 'إضافة مخزون', 'storage', 'create'),
  ('storage.edit', 'تعديل المخازن', 'storage', 'edit'),
  ('storage.delete', 'صرف أو حذف مخزون', 'storage', 'delete'),
  ('storage.export', 'تصدير المخزون', 'storage', 'export'),
  ('doctor.view', 'مشاهدة لوحة الطبيب', 'doctor', 'view'),
  ('announcements.view', 'مشاهدة الإعلانات', 'announcements', 'view'),
  ('announcements.create', 'إضافة إعلان', 'announcements', 'create'),
  ('announcements.edit', 'تعديل إعلان', 'announcements', 'edit'),
  ('announcements.delete', 'حذف إعلان', 'announcements', 'delete'),
  ('instructions.view', 'مشاهدة التعليمات', 'instructions', 'view'),
  ('instructions.create', 'إضافة تعليمات', 'instructions', 'create'),
  ('instructions.edit', 'تعديل التعليمات', 'instructions', 'edit'),
  ('instructions.delete', 'حذف التعليمات', 'instructions', 'delete'),
  ('salaries.view', 'مشاهدة الرواتب', 'salaries', 'view'),
  ('salaries.create', 'إضافة بند راتب', 'salaries', 'create'),
  ('salaries.edit', 'تعديل الرواتب', 'salaries', 'edit'),
  ('salaries.delete', 'حذف بند راتب', 'salaries', 'delete'),
  ('salaries.approve', 'اعتماد الرواتب', 'salaries', 'approve'),
  ('salaries.export', 'تصدير الرواتب', 'salaries', 'export'),
  ('permissions.positions', 'إدارة المناصب والصلاحيات', 'permissions', 'manage'),
  ('permissions.assignments', 'إسناد المناصب', 'permissions', 'manage'),
  ('permissions.overrides', 'إدارة الاستثناءات الفردية', 'permissions', 'manage'),
  ('permissions.audit', 'مشاهدة سجل التدقيق', 'activity', 'view'),
  ('holidays.view', 'مشاهدة الإجازات', 'holidays', 'view'),
  ('holidays.create', 'إضافة إجازة', 'holidays', 'create'),
  ('holidays.edit', 'تعديل إجازة', 'holidays', 'edit'),
  ('holidays.approve', 'اعتماد أو رفض إجازة', 'holidays', 'approve'),
  ('holidays.delete', 'حذف إجازة', 'holidays', 'delete'),
  ('reports.view', 'مشاهدة التقارير', 'reports', 'view'),
  ('reports.export', 'تصدير التقارير', 'reports', 'export'),
  ('settings.view', 'مشاهدة الإعدادات', 'settings', 'view'),
  ('settings.edit', 'تعديل الإعدادات', 'settings', 'edit')
ON CONFLICT (code) DO UPDATE
SET label = EXCLUDED.label,
    module_id = EXCLUDED.module_id,
    action = EXCLUDED.action,
    is_active = true;

CREATE FUNCTION apg_private.is_system_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT auth.uid() IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.web_system_admins AS a
      WHERE a.user_id = auth.uid()
    );
$$;

CREATE FUNCTION apg_private.has_permission(p_code text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
  SELECT auth.uid() IS NOT NULL
    AND (
      apg_private.is_system_admin()
      OR EXISTS (
        SELECT 1
        FROM public.employees AS e
        JOIN public.employee_positions AS ep
          ON ep.employee_id = e.id
        JOIN public.admin_positions AS p
          ON p.id = ep.position_id
        JOIN public.admin_position_permissions AS pp
          ON pp.position_id = p.id
        JOIN public.web_permission_catalog AS c
          ON c.code = pp.permission_code
        LEFT JOIN public.web_employee_position_status AS ps
          ON ps.employee_position_id = ep.id
        WHERE e.user_id = auth.uid()
          AND p.is_active
          AND c.is_active
          AND c.code = p_code
          AND COALESCE(ps.is_active, true)
      )
    );
$$;

CREATE FUNCTION apg_private.require_permission(p_code text)
RETURNS void
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT apg_private.has_permission(p_code) THEN
    RAISE EXCEPTION 'ليس لديك صلاحية تنفيذ العملية'
      USING ERRCODE = '42501';
  END IF;
END;
$$;

CREATE FUNCTION public.web_is_system_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, apg_private
AS $$
  SELECT apg_private.is_system_admin();
$$;

CREATE FUNCTION public.web_my_permissions()
RETURNS text[]
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, apg_private, auth
AS $$
  SELECT COALESCE(array_agg(c.code ORDER BY c.code), ARRAY[]::text[])
  FROM public.web_permission_catalog AS c
  WHERE c.is_active
    AND (
      apg_private.is_system_admin()
      OR EXISTS (
        SELECT 1
        FROM public.employees AS e
        JOIN public.employee_positions AS ep
          ON ep.employee_id = e.id
        JOIN public.admin_positions AS p
          ON p.id = ep.position_id
        JOIN public.admin_position_permissions AS pp
          ON pp.position_id = p.id
        LEFT JOIN public.web_employee_position_status AS ps
          ON ps.employee_position_id = ep.id
        WHERE e.user_id = auth.uid()
          AND p.is_active
          AND pp.permission_code = c.code
          AND COALESCE(ps.is_active, true)
      )
    );
$$;

CREATE FUNCTION public.web_link_employee_by_email(
  p_employee_id bigint,
  p_email text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  PERFORM apg_private.require_permission('employees.approve');

  SELECT u.id
  INTO v_user_id
  FROM auth.users AS u
  WHERE lower(u.email) = lower(btrim(p_email))
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'لا يوجد حساب Auth بهذا البريد'
      USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.employees
  SET user_id = v_user_id
  WHERE id = p_employee_id
    AND user_id IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'الموظف غير موجود أو مرتبط بحساب بالفعل'
      USING ERRCODE = '23505';
  END IF;

  RETURN v_user_id;
END;
$$;

CREATE FUNCTION apg_private.guard_position_permission_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
DECLARE
  v_position_id bigint;
  v_permission_code text;
BEGIN
  IF apg_private.is_system_admin() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  PERFORM apg_private.require_permission('permissions.positions');
  v_position_id := COALESCE(NEW.position_id, OLD.position_id);
  v_permission_code := COALESCE(NEW.permission_code, OLD.permission_code);

  IF EXISTS (
    SELECT 1
    FROM public.employee_positions AS ep
    JOIN public.employees AS e ON e.id = ep.employee_id
    WHERE ep.position_id = v_position_id
      AND e.user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'لا يمكن تعديل صلاحيات منصب معيّن لحسابك'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP IN ('INSERT', 'UPDATE')
     AND NOT apg_private.has_permission(v_permission_code) THEN
    RAISE EXCEPTION 'لا يمكنك منح صلاحية لا تملكها'
      USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE FUNCTION apg_private.guard_employee_position_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
DECLARE
  v_employee_id bigint;
  v_position_id bigint;
  v_user_id uuid;
BEGIN
  IF apg_private.is_system_admin() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  PERFORM apg_private.require_permission('permissions.assignments');
  v_employee_id := COALESCE(NEW.employee_id, OLD.employee_id);
  v_position_id := COALESCE(NEW.position_id, OLD.position_id);

  SELECT e.user_id
  INTO v_user_id
  FROM public.employees AS e
  WHERE e.id = v_employee_id;

  IF v_user_id = auth.uid() THEN
    RAISE EXCEPTION 'لا يمكنك تعيين منصب لحسابك بنفسك'
      USING ERRCODE = '42501';
  END IF;

  IF TG_OP IN ('INSERT', 'UPDATE') AND NOT EXISTS (
    SELECT 1 FROM public.admin_positions AS p
    WHERE p.id = v_position_id AND p.is_active
  ) THEN
    RAISE EXCEPTION 'لا يمكن تعيين منصب غير نشط'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP IN ('INSERT', 'UPDATE') AND EXISTS (
    SELECT 1
    FROM public.admin_position_permissions AS pp
    WHERE pp.position_id = v_position_id
      AND NOT apg_private.has_permission(pp.permission_code)
  ) THEN
    RAISE EXCEPTION 'لا يمكنك إسناد صلاحيات لا تملكها'
      USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE FUNCTION apg_private.guard_employee_sensitive_changes()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
BEGIN
  IF OLD.role IS DISTINCT FROM NEW.role THEN
    RAISE EXCEPTION 'يُدار الدور القديم من تطبيق Flutter ولا يمكن تغييره من لوحة الويب'
      USING ERRCODE = '42501';
  END IF;

  IF OLD.user_id IS DISTINCT FROM NEW.user_id
     AND NOT apg_private.is_system_admin()
     AND NOT apg_private.has_permission('employees.approve') THEN
    RAISE EXCEPTION 'لا تملك صلاحية ربط حساب الموظف'
      USING ERRCODE = '42501';
  END IF;

  IF OLD.status IS DISTINCT FROM NEW.status
     AND NOT apg_private.is_system_admin()
     AND NOT apg_private.has_permission('employees.edit') THEN
    RAISE EXCEPTION 'لا تملك صلاحية تغيير حالة الموظف'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

CREATE FUNCTION apg_private.guard_position_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
DECLARE
  v_employee_id bigint;
  v_user_id uuid;
BEGIN
  IF apg_private.is_system_admin() THEN
    NEW.updated_at := now();
    NEW.updated_by := auth.uid();
    RETURN NEW;
  END IF;

  PERFORM apg_private.require_permission('permissions.assignments');

  SELECT ep.employee_id
  INTO v_employee_id
  FROM public.employee_positions AS ep
  WHERE ep.id = NEW.employee_position_id;

  SELECT e.user_id INTO v_user_id
  FROM public.employees AS e
  WHERE e.id = v_employee_id;

  IF v_user_id = auth.uid() THEN
    RAISE EXCEPTION 'لا يمكنك تغيير حالة تعيينك بنفسك'
      USING ERRCODE = '42501';
  END IF;

  IF NEW.is_active AND EXISTS (
    SELECT 1
    FROM public.employee_positions AS ep
    JOIN public.admin_position_permissions AS pp
      ON pp.position_id = ep.position_id
    WHERE ep.id = NEW.employee_position_id
      AND NOT apg_private.has_permission(pp.permission_code)
  ) THEN
    RAISE EXCEPTION 'لا يمكنك تفعيل تعيين يتضمن صلاحيات لا تملكها'
      USING ERRCODE = '42501';
  END IF;

  NEW.updated_at := now();
  NEW.updated_by := auth.uid();
  RETURN NEW;
END;
$$;

CREATE FUNCTION apg_private.guard_admin_position_activation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
BEGIN
  IF apg_private.is_system_admin() THEN
    RETURN NEW;
  END IF;

  PERFORM apg_private.require_permission('permissions.positions');

  IF NEW.is_active AND EXISTS (
    SELECT 1
    FROM public.admin_position_permissions AS pp
    WHERE pp.position_id = NEW.id
      AND NOT apg_private.has_permission(pp.permission_code)
  ) THEN
    RAISE EXCEPTION 'لا يمكنك تفعيل منصب يتضمن صلاحيات لا تملكها'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

CREATE FUNCTION apg_private.guard_permission_catalog_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth, apg_private
AS $$
BEGIN
  IF apg_private.is_system_admin() THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  PERFORM apg_private.require_permission('permissions.positions');

  IF TG_OP IN ('INSERT', 'UPDATE')
     AND NEW.is_active
     AND EXISTS (
       SELECT 1
       FROM public.admin_position_permissions AS pp
       JOIN public.employee_positions AS ep
         ON ep.position_id = pp.position_id
       JOIN public.employees AS e ON e.id = ep.employee_id
       WHERE e.user_id = auth.uid()
         AND pp.permission_code = NEW.code
         AND NOT apg_private.has_permission(NEW.code)
     ) THEN
    RAISE EXCEPTION 'لا يمكنك تفعيل صلاحية غير ممنوحة لحسابك'
      USING ERRCODE = '42501';
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE FUNCTION apg_private.audit_admin_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, auth
AS $$
DECLARE
  v_row jsonb;
  v_old jsonb;
  v_new jsonb;
  v_entity_id text;
  v_changed_columns text[];
BEGIN
  v_old := CASE WHEN TG_OP = 'INSERT' THEN '{}'::jsonb ELSE to_jsonb(OLD) END;
  v_new := CASE WHEN TG_OP = 'DELETE' THEN '{}'::jsonb ELSE to_jsonb(NEW) END;
  v_row := CASE WHEN TG_OP = 'DELETE' THEN v_old ELSE v_new END;
  v_entity_id := COALESCE(
    v_row->>'id',
    v_row->>'position_id',
    v_row->>'employee_position_id',
    v_row->>'user_id'
  );

  SELECT COALESCE(array_agg(k.key ORDER BY k.key), ARRAY[]::text[])
  INTO v_changed_columns
  FROM jsonb_object_keys(v_old || v_new) AS k(key)
  WHERE v_old->k.key IS DISTINCT FROM v_new->k.key;

  INSERT INTO public.web_admin_audit_log (
    actor_user_id,
    action,
    entity_type,
    entity_id,
    details
  )
  VALUES (
    auth.uid(),
    TG_TABLE_NAME || '.' || lower(TG_OP),
    TG_TABLE_NAME,
    v_entity_id,
    jsonb_build_object('changed_columns', v_changed_columns)
  );

  RETURN COALESCE(NEW, OLD);
END;
$$;

CREATE TRIGGER guard_admin_position_permissions
BEFORE INSERT OR UPDATE OR DELETE ON public.admin_position_permissions
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_position_permission_change();

CREATE TRIGGER guard_admin_position_activation
BEFORE UPDATE OF is_active ON public.admin_positions
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_admin_position_activation();

CREATE TRIGGER guard_permission_catalog
BEFORE INSERT OR UPDATE OR DELETE ON public.web_permission_catalog
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_permission_catalog_change();

CREATE TRIGGER guard_employee_position_assignments
BEFORE INSERT OR UPDATE OR DELETE ON public.employee_positions
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_employee_position_change();

CREATE TRIGGER guard_employee_sensitive_changes
BEFORE UPDATE OF role, user_id, status ON public.employees
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_employee_sensitive_changes();

CREATE TRIGGER guard_employee_position_status
BEFORE INSERT OR UPDATE ON public.web_employee_position_status
FOR EACH ROW EXECUTE FUNCTION apg_private.guard_position_status_change();

CREATE TRIGGER audit_admin_positions
AFTER INSERT OR UPDATE OR DELETE ON public.admin_positions
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_employee_positions
AFTER INSERT OR UPDATE OR DELETE ON public.employee_positions
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_position_permissions
AFTER INSERT OR UPDATE OR DELETE ON public.admin_position_permissions
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_permission_catalog
AFTER INSERT OR UPDATE OR DELETE ON public.web_permission_catalog
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_position_status
AFTER INSERT OR UPDATE OR DELETE ON public.web_employee_position_status
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_system_admins
AFTER INSERT OR UPDATE OR DELETE ON public.web_system_admins
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

CREATE TRIGGER audit_employee_admin_changes
AFTER INSERT OR UPDATE OR DELETE ON public.employees
FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event();

DO $$
DECLARE
  v_table text;
BEGIN
  FOREACH v_table IN ARRAY ARRAY[
    'departments', 'shifts', 'glass_products', 'product_storage',
    'storage_locations', 'orders', 'holidays', 'penalties', 'car',
    'car_items', 'waiting_cars', 'waiting_car_items', 'new_storage',
    'new_storage_items'
  ]
  LOOP
    EXECUTE format(
      'CREATE TRIGGER %I AFTER INSERT OR UPDATE OR DELETE ON public.%I '
      'FOR EACH ROW EXECUTE FUNCTION apg_private.audit_admin_event()',
      'apg_audit_' || v_table,
      v_table
    );
  END LOOP;
END;
$$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA apg_private
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION apg_private.is_system_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION apg_private.has_permission(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.web_is_system_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.web_my_permissions() TO authenticated;
GRANT EXECUTE ON FUNCTION public.web_link_employee_by_email(bigint, text) TO authenticated;
REVOKE ALL ON FUNCTION public.web_is_system_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.web_my_permissions() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.web_link_employee_by_email(bigint, text) FROM PUBLIC, anon;
