
CREATE OR REPLACE FUNCTION public.lands_before_write() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.area_sqm > 0 THEN
    NEW.area_hectares := round((NEW.area_sqm / 10000)::numeric, 2);
    NEW.area_acres := round((NEW.area_sqm / 4047)::numeric, 2);
  END IF;
  IF TG_OP = 'UPDATE' THEN
    NEW.owner_id := OLD.owner_id;
    IF coalesce(current_setting('app.counting_view', true), '') = 'on' THEN
      RETURN NEW;
    END IF;
    NEW.updated_at := now();
    IF auth.uid() IS NOT NULL THEN
      NEW.view_count := OLD.view_count;
      NEW.last_viewed_at := OLD.last_viewed_at;
      IF NEW.agency_id IS NOT NULL AND NEW.verification_status IS DISTINCT FROM OLD.verification_status
         AND public.agency_role(NEW.agency_id) IS DISTINCT FROM 'admin' THEN
        RAISE EXCEPTION 'Only an Admin can change verification status.';
      END IF;
    END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.record_land_view(_land bigint, _user_agent text DEFAULT NULL, _referrer text DEFAULT NULL)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c integer;
BEGIN
  IF NOT public.can_view_land(_land) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  PERFORM set_config('app.counting_view', 'on', true);
  UPDATE public.lands SET view_count = view_count + 1, last_viewed_at = now() WHERE id = _land RETURNING view_count INTO c;
  PERFORM set_config('app.counting_view', 'off', true);
  INSERT INTO public.land_views(location_id, user_id, user_agent, referrer) VALUES (_land, auth.uid(), _user_agent, _referrer);
  INSERT INTO public.activity_logs(location_id, user_id, user_email, action, details) VALUES (_land, auth.uid(), public.current_email(), 'viewed', 'Viewed land details');
  RETURN c;
END $$;
