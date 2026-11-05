
CREATE OR REPLACE FUNCTION public.is_authorized_viewer(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.authorized_viewers v WHERE v.location_id = _land AND lower(v.authorized_email) = public.current_email())
$$;
DROP POLICY "view lands" ON public.lands;
CREATE POLICY "view lands" ON public.lands FOR SELECT TO authenticated USING (
  NOT is_private OR owner_id = auth.uid()
  OR (agency_id IS NOT NULL AND public.agency_role(agency_id) IS NOT NULL)
  OR public.is_authorized_viewer(id));
DROP POLICY "members read agency" ON public.agencies;
CREATE POLICY "members read agency" ON public.agencies FOR SELECT TO authenticated USING (created_by = auth.uid() OR public.agency_role(id) IS NOT NULL);
