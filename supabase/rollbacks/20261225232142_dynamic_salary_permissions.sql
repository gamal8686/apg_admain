DROP POLICY IF EXISTS salary_details_read_authorized
ON public.salary_details;
CREATE POLICY salary_details_read_authorized
ON public.salary_details FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = salary_details.employee_id
      AND e.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS salary_items_read_authorized
ON public.salary_items;
CREATE POLICY salary_items_read_authorized
ON public.salary_items FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = salary_items.employee_id
      AND e.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS penalties_read_authorized
ON public.penalties;
CREATE POLICY penalties_read_authorized
ON public.penalties FOR SELECT TO authenticated
USING (
  apg_private.has_permission('salaries.view')
  OR EXISTS (SELECT 1 FROM public.doctor d WHERE d.user_id = auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.employees e
    WHERE e.id = penalties.employee_id
      AND e.user_id = auth.uid()
  )
);
