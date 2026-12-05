CREATE OR REPLACE FUNCTION public.agency_role(_agency bigint) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.agency_memberships
  WHERE agency_id = _agency AND status = 'active' AND user_id = auth.uid()
  ORDER BY CASE role WHEN 'admin' THEN 1 WHEN 'agent' THEN 2 ELSE 3 END LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.can_view_land(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.lands l WHERE l.id = _land AND
    CASE WHEN l.agency_id IS NOT NULL THEN public.agency_role(l.agency_id) IS NOT NULL
    ELSE NOT l.is_private OR l.owner_id = auth.uid() OR EXISTS (
      SELECT 1 FROM public.authorized_viewers v WHERE v.location_id = l.id AND lower(v.authorized_email) = public.current_email()
    ) END)
$$;
CREATE OR REPLACE FUNCTION public.can_manage_land_children(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.can_edit_land(_land)
$$;
-- This legacy helper governs owner-management surfaces: personal owner or current agency admin.
CREATE OR REPLACE FUNCTION public.is_land_owner(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.lands l WHERE l.id = _land AND
    CASE WHEN l.agency_id IS NULL THEN l.owner_id = auth.uid() ELSE public.agency_role(l.agency_id) = 'admin' END)
$$;
ALTER POLICY "view lands" ON public.lands USING (
  CASE WHEN agency_id IS NOT NULL THEN public.agency_role(agency_id) IS NOT NULL
  ELSE NOT is_private OR owner_id = auth.uid() OR public.is_authorized_viewer(id) END
);
ALTER POLICY "members read agency" ON public.agencies USING (public.agency_role(id) IS NOT NULL OR (created_by = auth.uid() AND NOT EXISTS (SELECT 1 FROM public.agency_memberships m WHERE m.agency_id = agencies.id)));
ALTER POLICY "owner or viewer reads" ON public.authorized_viewers USING (public.is_land_owner(location_id) OR (lower(authorized_email) = public.current_email() AND public.can_view_land(location_id)));

-- Explicit identity helper is private; the public reader uses it without impersonating JWT claims.
CREATE FUNCTION public.can_share_land_as(_user uuid, _land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT _user IS NOT NULL AND EXISTS (SELECT 1 FROM public.lands l WHERE l.id = _land AND
    CASE WHEN l.agency_id IS NULL THEN l.owner_id = _user ELSE EXISTS (
      SELECT 1 FROM public.agency_memberships m WHERE m.agency_id = l.agency_id AND m.user_id = _user AND m.status = 'active' AND m.role IN ('admin','agent')
    ) END)
$$;
REVOKE ALL ON FUNCTION public.can_share_land_as(uuid,bigint) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.can_share_land_as(uuid,bigint) TO service_role;
CREATE FUNCTION public.can_share_land(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT public.can_share_land_as(auth.uid(), _land) $$;
REVOKE ALL ON FUNCTION public.can_share_land(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_share_land(bigint) TO authenticated, service_role;
CREATE FUNCTION public.can_admin_land(_land bigint) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.lands l WHERE l.id = _land AND l.agency_id IS NOT NULL AND public.agency_role(l.agency_id) = 'admin')
$$;
REVOKE ALL ON FUNCTION public.can_admin_land(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_admin_land(bigint) TO authenticated, service_role;
ALTER POLICY "create links" ON public.shared_links WITH CHECK (created_by = auth.uid() AND public.can_share_land(location_id));
ALTER POLICY "own links read" ON public.shared_links USING ((created_by = auth.uid() AND public.can_share_land(location_id)) OR public.can_admin_land(location_id));
ALTER POLICY "own links update" ON public.shared_links USING ((created_by = auth.uid() AND public.can_share_land(location_id)) OR public.can_admin_land(location_id)) WITH CHECK ((created_by = auth.uid() AND public.can_share_land(location_id)) OR public.can_admin_land(location_id));
ALTER POLICY "own links delete" ON public.shared_links USING ((created_by = auth.uid() AND public.can_share_land(location_id)) OR public.can_admin_land(location_id));
CREATE FUNCTION public.guard_shared_link() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (NEW.location_id,NEW.created_by,NEW.token,NEW.created_at) IS DISTINCT FROM (OLD.location_id,OLD.created_by,OLD.token,OLD.created_at) THEN
    RAISE EXCEPTION 'Share link target, creator and token are immutable' USING ERRCODE = '42501';
  END IF;
  IF NOT OLD.is_active AND NEW.is_active THEN RAISE EXCEPTION 'Revoked links cannot be reactivated' USING ERRCODE = '42501'; END IF;
  IF auth.uid() IS NOT NULL AND NEW.created_by <> auth.uid() AND (NEW.is_active OR NEW.expires_at IS DISTINCT FROM OLD.expires_at) THEN
    RAISE EXCEPTION 'Agency administrators may only revoke another member''s link' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_shared_link BEFORE UPDATE ON public.shared_links FOR EACH ROW EXECUTE FUNCTION public.guard_shared_link();

ALTER TABLE public.lands ADD COLUMN verified_by uuid, ADD COLUMN verified_at timestamptz;
COMMENT ON COLUMN public.lands.verified_by IS 'Agency-admin verification provenance; NULL for legacy/unattested statuses. Never backfilled without review.';
CREATE FUNCTION public.guard_land_authorization() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.verification_status := 'pending'; NEW.verified_by := NULL; NEW.verified_at := NULL;
  ELSE
    IF NEW.agency_id IS DISTINCT FROM OLD.agency_id AND auth.uid() IS NOT NULL AND (
      (OLD.agency_id IS NOT NULL AND public.agency_role(OLD.agency_id) IS DISTINCT FROM 'admin') OR
      (NEW.agency_id IS NOT NULL AND public.agency_role(NEW.agency_id) IS DISTINCT FROM 'admin')
    ) THEN RAISE EXCEPTION 'Only agency administrators may transfer agency records' USING ERRCODE = '42501'; END IF;
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
      IF auth.uid() IS NULL OR NEW.agency_id IS NULL OR public.agency_role(NEW.agency_id) IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'Only an active agency administrator may change verification' USING ERRCODE = '42501';
      END IF;
      NEW.verified_by := auth.uid(); NEW.verified_at := now();
    ELSE
      NEW.verified_by := OLD.verified_by; NEW.verified_at := OLD.verified_at;
    END IF;
    IF NEW.agency_id IS DISTINCT FROM OLD.agency_id THEN
      NEW.verification_status := 'pending'; NEW.verified_by := NULL; NEW.verified_at := NULL;
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER a_guard_land_authorization BEFORE INSERT OR UPDATE ON public.lands FOR EACH ROW EXECUTE FUNCTION public.guard_land_authorization();

CREATE OR REPLACE FUNCTION public.view_shared_land(_token text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE s public.shared_links; l public.lands; v_status text;
BEGIN
  SELECT * INTO s FROM public.shared_links WHERE token = _token FOR UPDATE;
  IF NOT FOUND OR NOT s.is_active THEN RETURN jsonb_build_object('error','not_found'); END IF;
  IF s.expires_at IS NOT NULL AND s.expires_at <= now() THEN RETURN jsonb_build_object('error','expired'); END IF;
  SELECT * INTO l FROM public.lands WHERE id = s.location_id FOR SHARE;
  IF NOT FOUND THEN RETURN jsonb_build_object('error','not_found'); END IF;
  IF l.agency_id IS NOT NULL THEN
    -- Lock membership against concurrent removal for the duration of this request.
    PERFORM 1 FROM public.agency_memberships WHERE agency_id = l.agency_id AND user_id = s.created_by AND status = 'active' AND role IN ('admin','agent') FOR SHARE;
    IF NOT FOUND THEN RETURN jsonb_build_object('error','not_found'); END IF;
  END IF;
  IF NOT public.can_share_land_as(s.created_by, s.location_id) THEN RETURN jsonb_build_object('error','not_found'); END IF;
  v_status := CASE WHEN l.agency_id IS NOT NULL AND l.verified_by IS NOT NULL AND l.verified_at IS NOT NULL THEN l.verification_status ELSE 'pending' END;
  UPDATE public.shared_links SET view_count = view_count + 1 WHERE id = s.id;
  INSERT INTO public.land_views(location_id,user_id) VALUES (s.location_id,auth.uid());
  RETURN jsonb_build_object('location',jsonb_build_object(
    'id',l.id,'title',l.title,'description',l.description,'polygon',l.polygon,
    'area_sqm',l.area_sqm,'area_hectares',l.area_hectares,'area_acres',l.area_acres,'center_lat',l.center_lat,'center_lon',l.center_lon,
    'human_readable_address',l.human_readable_address,'elevation_m',l.elevation_m,'terrain_difficulty',l.terrain_difficulty,'primary_land_use',l.primary_land_use,
    'verification_status',v_status,'verification_source',CASE WHEN v_status = 'verified' THEN 'agency' ELSE 'unverified' END,
    'beacons',COALESCE((SELECT jsonb_agg(jsonb_build_object('beacon_number',b.beacon_number,'latitude',b.latitude,'longitude',b.longitude) ORDER BY b.beacon_number) FROM public.beacons b WHERE b.location_id=l.id),'[]'::jsonb)),
    'shared_by',CASE WHEN l.agency_id IS NOT NULL THEN 'Agency member' ELSE 'Land owner' END,'shared_at',s.created_at,'views',s.view_count+1);
END $$;
REVOKE ALL ON FUNCTION public.view_shared_land(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.view_shared_land(text) TO anon,authenticated,service_role;

-- Reports are snapshots of land data and must lose access with the source agency record.
ALTER POLICY "own reports" ON public.reports USING (owner_id=auth.uid() AND public.can_view_land(location_id));
ALTER POLICY "update reports" ON public.reports USING (owner_id=auth.uid() AND public.can_view_land(location_id)) WITH CHECK (owner_id=auth.uid() AND public.can_view_land(location_id));
ALTER POLICY "delete reports" ON public.reports USING (owner_id=auth.uid() AND public.can_view_land(location_id));
CREATE FUNCTION public.guard_report_identity() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (NEW.location_id,NEW.owner_id) IS DISTINCT FROM (OLD.location_id,OLD.owner_id) THEN RAISE EXCEPTION 'Report source and owner are immutable' USING ERRCODE='42501'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_report_identity BEFORE UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION public.guard_report_identity();
ALTER POLICY "reports read" ON storage.objects USING (bucket_id='reports' AND (storage.foldername(name))[1]=auth.uid()::text AND EXISTS (SELECT 1 FROM public.reports r WHERE r.storage_path=name AND r.owner_id=auth.uid() AND public.can_view_land(r.location_id)));
ALTER POLICY "reports write" ON storage.objects WITH CHECK (bucket_id='reports' AND (storage.foldername(name))[1]=auth.uid()::text AND EXISTS (SELECT 1 FROM public.reports r WHERE name=auth.uid()::text || '/report_' || r.id::text || '.pdf' AND r.owner_id=auth.uid() AND public.can_view_land(r.location_id)));
ALTER POLICY "reports delete" ON storage.objects USING (bucket_id='reports' AND (storage.foldername(name))[1]=auth.uid()::text AND EXISTS (SELECT 1 FROM public.reports r WHERE name=auth.uid()::text || '/report_' || r.id::text || '.pdf' AND r.owner_id=auth.uid() AND public.can_view_land(r.location_id)));
ALTER POLICY "docs read" ON storage.objects USING (bucket_id='legal-documents' AND EXISTS (SELECT 1 FROM public.legal_documents d WHERE d.storage_path=name AND (storage.foldername(name))[1]=d.location_id::text AND public.can_view_land(d.location_id)));
CREATE FUNCTION public.guard_document_path() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF split_part(NEW.storage_path,'/',1) <> NEW.location_id::text OR NEW.storage_path LIKE '%/../%' THEN RAISE EXCEPTION 'Document path must belong to its land' USING ERRCODE='42501'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_document_path BEFORE INSERT OR UPDATE ON public.legal_documents FOR EACH ROW EXECUTE FUNCTION public.guard_document_path();

-- Only the anonymous shared-reader is callable without a session.
REVOKE EXECUTE ON FUNCTION public.agency_role(bigint), public.can_view_land(bigint), public.can_edit_land(bigint), public.can_manage_land_children(bigint), public.is_land_owner(bigint), public.is_authorized_viewer(bigint) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.agency_role(bigint), public.can_view_land(bigint), public.can_edit_land(bigint), public.can_manage_land_children(bigint), public.is_land_owner(bigint), public.is_authorized_viewer(bigint) TO authenticated,service_role;