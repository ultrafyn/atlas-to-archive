ALTER POLICY "members read agency" ON public.agencies USING (public.agency_role(id) IS NOT NULL);
CREATE OR REPLACE FUNCTION public.guard_shared_link() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF (NEW.location_id,NEW.created_by,NEW.token,NEW.created_at) IS DISTINCT FROM (OLD.location_id,OLD.created_by,OLD.token,OLD.created_at) THEN
    RAISE EXCEPTION 'Share link target, creator and token are immutable' USING ERRCODE = '42501';
  END IF;
  IF NOT OLD.is_active AND NEW.is_active THEN RAISE EXCEPTION 'Revoked links cannot be reactivated' USING ERRCODE = '42501'; END IF;
  IF auth.uid() IS NOT NULL AND NEW.created_by <> auth.uid() AND ((NEW.is_active IS DISTINCT FROM OLD.is_active AND NEW.is_active) OR NEW.expires_at IS DISTINCT FROM OLD.expires_at) THEN
    RAISE EXCEPTION 'Agency administrators may only revoke another member''s link' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END $$;