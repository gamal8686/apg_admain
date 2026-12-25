DROP POLICY IF EXISTS apg_employee_image_read ON storage.objects;
CREATE POLICY apg_employee_image_read
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'employees'
  AND EXISTS (
    SELECT 1
    FROM public.employees AS e
    WHERE e.image IS NOT NULL
      AND (
        e.image = storage.objects.name
        OR e.image = 'employees/' || storage.objects.name
        OR regexp_replace(e.image, '^.*/employees/', '') = storage.objects.name
      )
  )
);

DROP POLICY IF EXISTS apg_president_image_read ON storage.objects;
CREATE POLICY apg_president_image_read
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'president-images'
  AND EXISTS (
    SELECT 1
    FROM public.doctor AS d
    WHERE d.image_url IS NOT NULL
      AND (
        d.image_url = storage.objects.name
        OR d.image_url = 'president-images/' || storage.objects.name
        OR regexp_replace(d.image_url, '^.*/president-images/', '') = storage.objects.name
      )
  )
);
