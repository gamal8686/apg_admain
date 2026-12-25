REVOKE ALL ON storage.objects FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON storage.objects TO authenticated;
