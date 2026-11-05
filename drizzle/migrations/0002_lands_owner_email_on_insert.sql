
CREATE OR REPLACE FUNCTION public.lands_keep_owner_email() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    NEW.owner_email := OLD.owner_email;
  ELSIF auth.uid() IS NOT NULL THEN
    NEW.owner_email := public.current_email();
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER lands_keep_owner_email ON public.lands;
CREATE TRIGGER lands_keep_owner_email BEFORE INSERT OR UPDATE ON public.lands FOR EACH ROW EXECUTE FUNCTION public.lands_keep_owner_email();
