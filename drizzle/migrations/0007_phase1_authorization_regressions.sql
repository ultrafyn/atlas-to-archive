-- Rerunnable PostgreSQL regression suite. Requires a role-capable database test connection.
-- The nested exception rolls back ALL fixtures and role/claim changes on success.
DO $tests$
DECLARE
  a bigint := -9000000000001;
  admin_id uuid := gen_random_uuid(); agent_id uuid := gen_random_uuid(); outsider_id uuid := gen_random_uuid();
  token_value text := gen_random_uuid()::text;
  result jsonb; n integer; status_value text; by_value uuid; at_value timestamptz;
BEGIN
  BEGIN
    INSERT INTO public.agencies(id,name,slug) VALUES (a,'Rollback-only security fixture',gen_random_uuid()::text);
    INSERT INTO public.agency_memberships(id,agency_id,user_id,email,role,status) VALUES
      (a,a,admin_id,admin_id::text || '@example.invalid','admin','active'),
      (a-1,a,agent_id,agent_id::text || '@example.invalid','agent','active');
    INSERT INTO public.lands(id,owner_id,title,polygon,agency_id) VALUES (a,agent_id,'Rollback agency land','{}',a);
    INSERT INTO public.lands(id,owner_id,title,polygon) VALUES (a-1,agent_id,'Rollback personal land','{}');
    INSERT INTO public.legal_documents(id,location_id,document_type,document_name,storage_path,uploaded_by) VALUES (a,a,'other','Rollback document',a::text || '/fixture.pdf',agent_id);
    INSERT INTO storage.objects(bucket_id,name) VALUES ('legal-documents',a::text || '/fixture.pdf');
    INSERT INTO public.beacons(id,location_id,beacon_number,latitude,longitude) VALUES (a,a,1,0,0);
    INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (a,a,agent_id,token_value);
    INSERT INTO public.reports(id,owner_id,location_id,status,storage_path) VALUES (a,agent_id,a,'completed',agent_id::text || '/report_' || a::text || '.pdf');
    INSERT INTO storage.objects(bucket_id,name) VALUES ('reports',agent_id::text || '/report_' || a::text || '.pdf');
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'email',agent_id::text || '@example.invalid','role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';

    -- 1 Personal owner cannot verify through a direct API-equivalent update.
    BEGIN
      UPDATE public.lands SET verification_status='verified' WHERE id=a-1;
      RAISE EXCEPTION 'FAIL 1: personal owner verified land';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    SELECT verification_status INTO status_value FROM public.lands WHERE id=a-1;
    IF status_value IS DISTINCT FROM 'pending' THEN RAISE EXCEPTION 'FAIL 1: status changed'; END IF;

    -- 2 Admin may verify eligible agency land; attribution is assigned by the database.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    UPDATE public.lands SET verification_status='verified' WHERE id=a RETURNING verification_status,verified_by,verified_at INTO status_value,by_value,at_value;
    IF status_value IS DISTINCT FROM 'verified' OR by_value IS DISTINCT FROM admin_id OR at_value IS NULL THEN RAISE EXCEPTION 'FAIL 2: agency verification/provenance'; END IF;

    -- 3 All inserts start pending, even when the administrator supplies forged attribution.
    INSERT INTO public.lands(id,owner_id,title,polygon,agency_id,verification_status,verified_by) VALUES (a-2,admin_id,'New agency fixture','{}',a,'verified',admin_id) RETURNING verification_status,verified_by INTO status_value,by_value;
    IF status_value IS DISTINCT FROM 'pending' OR by_value IS NOT NULL THEN RAISE EXCEPTION 'FAIL 3: agency creation not pending'; END IF;
    INSERT INTO public.lands(id,owner_id,title,polygon,verification_status) VALUES (a-3,admin_id,'New personal fixture','{}','verified') RETURNING verification_status INTO status_value;
    IF status_value IS DISTINCT FROM 'pending' THEN RAISE EXCEPTION 'FAIL 3: personal creation not pending'; END IF;

    -- 4-6 Removed creator loses land, children, documents and public share access; records stay intact.
    DELETE FROM public.agency_memberships WHERE agency_id=a AND user_id=agent_id;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT count(*) INTO n FROM public.lands WHERE id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 4: removed creator retains land'; END IF;
    SELECT count(*) INTO n FROM public.agencies WHERE id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 4: removed member retains agency'; END IF;
    SELECT count(*) INTO n FROM public.beacons WHERE location_id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 4: removed creator retains beacons'; END IF;
    SELECT count(*) INTO n FROM public.polygon_history WHERE location_id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 4: removed creator retains history'; END IF;
    SELECT count(*) INTO n FROM public.activity_logs WHERE location_id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 4: removed creator retains activity'; END IF;
    SELECT count(*) INTO n FROM public.legal_documents WHERE location_id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 5: removed creator retains documents'; END IF;
    SELECT count(*) INTO n FROM storage.objects WHERE bucket_id='legal-documents' AND name=a::text || '/fixture.pdf';
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 5: removed creator retains document storage'; END IF;
    SELECT public.view_shared_land(token_value) INTO result;
    IF result IS DISTINCT FROM '{"error":"not_found"}'::jsonb THEN RAISE EXCEPTION 'FAIL 6: removed member link discloses data'; END IF;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    EXECUTE 'SET LOCAL ROLE anon';
    SELECT public.view_shared_land(token_value) INTO result;
    IF result IS DISTINCT FROM '{"error":"not_found"}'::jsonb THEN RAISE EXCEPTION 'FAIL 6: anonymous removed-member link'; END IF;

    -- 7 Admin may revoke another member link, including after that member was removed.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN
      UPDATE public.shared_links SET expires_at=now()+interval '10 days' WHERE token=token_value;
      RAISE EXCEPTION 'FAIL 7: admin extended another member link';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    UPDATE public.shared_links SET is_active=false WHERE token=token_value;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n<>1 THEN RAISE EXCEPTION 'FAIL 7: admin could not revoke member link'; END IF;
    SELECT count(*) INTO n FROM public.lands WHERE id=a;
    IF n<>1 THEN RAISE EXCEPTION 'FAIL 4: record not preserved for admin'; END IF;

    -- Restore the TEST membership and create a fresh TEST link (revoked links stay revoked).
    INSERT INTO public.agency_memberships(id,agency_id,user_id,email,role,status) VALUES (a-1,a,agent_id,agent_id::text || '@example.invalid','agent','active');
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (a-1,a,agent_id,token_value || '-fresh');

    -- 8 Unrelated authenticated users cannot retrieve private documents or issue storage reads.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',outsider_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT count(*) INTO n FROM public.legal_documents WHERE location_id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 8: unrelated user reads document'; END IF;
    SELECT count(*) INTO n FROM storage.objects WHERE bucket_id='legal-documents' AND name=a::text || '/fixture.pdf';
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 8: unrelated user reads private storage'; END IF;
    BEGIN
      INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (a-5,a,outsider_id,'unauthorized-fixture');
      RAISE EXCEPTION 'FAIL 8: unrelated user shares private land';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    -- An authenticated public reader is allowed the same approved projection as anon.
    SELECT public.view_shared_land(token_value || '-fresh') INTO result;
    IF result->'location' IS NULL THEN RAISE EXCEPTION 'FAIL 8: signed-in public read broken'; END IF;

    -- 9 Link target, creator and token are immutable, even for another land the caller owns.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN
      UPDATE public.shared_links SET location_id=a-1 WHERE token=token_value || '-fresh';
      RAISE EXCEPTION 'FAIL 9: share link retargeted';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      UPDATE public.shared_links SET created_by=outsider_id WHERE token=token_value || '-fresh';
      RAISE EXCEPTION 'FAIL 9: share creator changed';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      UPDATE public.shared_links SET token='replacement-fixture-token' WHERE token=token_value || '-fresh';
      RAISE EXCEPTION 'FAIL 9: share token changed';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;

    -- 10 Expired/revoked links disclose no land; revocation is irreversible for that token.
    UPDATE public.shared_links SET expires_at=now()-interval '1 second' WHERE token=token_value || '-fresh';
    SELECT public.view_shared_land(token_value || '-fresh') INTO result;
    IF result IS DISTINCT FROM '{"error":"expired"}'::jsonb THEN RAISE EXCEPTION 'FAIL 10: expired link data'; END IF;
    UPDATE public.shared_links SET is_active=false WHERE token=token_value || '-fresh';
    BEGIN
      UPDATE public.shared_links SET is_active=true WHERE token=token_value || '-fresh';
      RAISE EXCEPTION 'FAIL 10: revoked link reactivated';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    SELECT public.view_shared_land(token_value || '-fresh') INTO result;
    IF result IS DISTINCT FROM '{"error":"not_found"}'::jsonb THEN RAISE EXCEPTION 'FAIL 10: revoked link data'; END IF;

    -- 11 Agents cannot verify, forge provenance, or detach land to regain creator ownership.
    BEGIN
      UPDATE public.lands SET verification_status='unverified' WHERE id=a;
      RAISE EXCEPTION 'FAIL 11: agent changed verification';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    BEGIN
      UPDATE public.lands SET agency_id=NULL WHERE id=a;
      RAISE EXCEPTION 'FAIL 11: agent detached agency record';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    UPDATE public.lands SET verified_by=agent_id WHERE id=a RETURNING verified_by INTO by_value;
    IF by_value IS DISTINCT FROM admin_id THEN RAISE EXCEPTION 'FAIL 11: forged provenance'; END IF;

    -- 12 Viewer roles and pending invitations cannot share; invitations cannot read agency land.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    UPDATE public.agency_memberships SET role='viewer' WHERE agency_id=a AND user_id=agent_id;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    BEGIN
      INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (a-5,a,agent_id,'viewer-fixture');
      RAISE EXCEPTION 'FAIL 12: viewer shares agency land';
    EXCEPTION WHEN insufficient_privilege THEN NULL; END;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    UPDATE public.agency_memberships SET status='invited' WHERE agency_id=a AND user_id=agent_id;
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',agent_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    SELECT count(*) INTO n FROM public.lands WHERE id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 12: pending invitation reads land'; END IF;

    -- 13 Report snapshots and report objects cannot retain former-member access.
    SELECT count(*) INTO n FROM public.reports WHERE id=a;
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 13: inactive member retains report'; END IF;
    SELECT count(*) INTO n FROM storage.objects WHERE bucket_id='reports' AND name=agent_id::text || '/report_' || a::text || '.pdf';
    IF n<>0 THEN RAISE EXCEPTION 'FAIL 13: inactive member retains report storage'; END IF;

    -- 14 Public data has an exact allowlist and never discloses personal contact data.
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims',jsonb_build_object('sub',admin_id,'role','authenticated')::text,true);
    EXECUTE 'SET LOCAL ROLE authenticated';
    INSERT INTO public.shared_links(id,location_id,created_by,token) VALUES (a-2,a,admin_id,token_value || '-admin');
    EXECUTE 'RESET ROLE';
    PERFORM set_config('request.jwt.claims','{"role":"anon"}',true);
    EXECUTE 'SET LOCAL ROLE anon';
    SELECT public.view_shared_land(token_value || '-admin') INTO result;
    IF result->'location' IS NULL OR result->'location'->>'verification_source' IS DISTINCT FROM 'agency' THEN RAISE EXCEPTION 'FAIL 14: public agency verification'; END IF;
    SELECT count(*) INTO n FROM jsonb_object_keys(result->'location');
    IF n<>16 OR (result->'location') - ARRAY['id','title','description','polygon','area_sqm','area_hectares','area_acres','center_lat','center_lon','human_readable_address','elevation_m','terrain_difficulty','primary_land_use','verification_status','verification_source','beacons'] <> '{}'::jsonb THEN RAISE EXCEPTION 'FAIL 14: unexpected public fields'; END IF;
    IF result->>'shared_by' IS DISTINCT FROM 'Agency member' THEN RAISE EXCEPTION 'FAIL 14: personal email exposed'; END IF;
    RAISE EXCEPTION USING ERRCODE='ZX001', MESSAGE='Security fixtures complete; roll back subtransaction';
  EXCEPTION WHEN SQLSTATE 'ZX001' THEN
    RAISE NOTICE 'PASS: all 14 PostgreSQL security regression groups; fixtures rolled back';
  END;
END
$tests$;