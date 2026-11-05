
ALTER TABLE public.lands ADD COLUMN owner_email text NOT NULL DEFAULT public.current_email();

CREATE OR REPLACE FUNCTION public.can_manage_land_children(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.lands l WHERE l.id = _land AND (
      l.owner_id = auth.uid()
      OR (l.agency_id IS NOT NULL AND public.agency_role(l.agency_id) IN ('admin','agent'))
    ))
$$;

DROP POLICY "add beacons" ON public.beacons;
DROP POLICY "edit beacons" ON public.beacons;
DROP POLICY "delete beacons" ON public.beacons;
CREATE POLICY "add beacons" ON public.beacons FOR INSERT TO authenticated WITH CHECK (public.can_manage_land_children(location_id));
CREATE POLICY "edit beacons" ON public.beacons FOR UPDATE TO authenticated USING (public.can_manage_land_children(location_id)) WITH CHECK (public.can_manage_land_children(location_id));
CREATE POLICY "delete beacons" ON public.beacons FOR DELETE TO authenticated USING (public.can_manage_land_children(location_id));

DROP POLICY "add docs" ON public.legal_documents;
DROP POLICY "delete docs" ON public.legal_documents;
CREATE POLICY "add docs" ON public.legal_documents FOR INSERT TO authenticated WITH CHECK (public.can_manage_land_children(location_id) AND uploaded_by = auth.uid());
CREATE POLICY "delete docs" ON public.legal_documents FOR DELETE TO authenticated USING (public.can_manage_land_children(location_id));

DROP POLICY "docs write" ON storage.objects;
DROP POLICY "docs delete" ON storage.objects;
CREATE POLICY "docs write" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'legal-documents' AND public.can_manage_land_children(((storage.foldername(name))[1])::bigint));
CREATE POLICY "docs delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'legal-documents' AND public.can_manage_land_children(((storage.foldername(name))[1])::bigint));

CREATE OR REPLACE FUNCTION public.lands_keep_owner_email() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN NEW.owner_email := OLD.owner_email; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER lands_keep_owner_email BEFORE UPDATE ON public.lands FOR EACH ROW EXECUTE FUNCTION public.lands_keep_owner_email();
