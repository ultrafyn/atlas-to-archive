CREATE OR REPLACE FUNCTION public.guard_report_identity() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.id,NEW.location_id,NEW.owner_id) IS DISTINCT FROM (OLD.id,OLD.location_id,OLD.owner_id) THEN
    RAISE EXCEPTION 'Report source, identifier and owner are immutable' USING ERRCODE='42501';
  END IF;
  IF NEW.storage_path IS NOT NULL AND NEW.storage_path IS DISTINCT FROM NEW.owner_id::text || '/report_' || NEW.id::text || '.pdf' THEN
    RAISE EXCEPTION 'Report path must belong to this report and owner' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER guard_report_identity ON public.reports;
CREATE TRIGGER guard_report_identity BEFORE INSERT OR UPDATE ON public.reports FOR EACH ROW EXECUTE FUNCTION public.guard_report_identity();