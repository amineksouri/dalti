CREATE TABLE public.owner_auth_sessions (session_id uuid PRIMARY KEY, user_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz);
GRANT ALL ON public.owner_auth_sessions TO service_role;
ALTER TABLE public.owner_auth_sessions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_platform_owner() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
SELECT EXISTS(SELECT 1 FROM public.user_roles r JOIN auth.users u ON u.id=r.user_id JOIN public.owner_auth_sessions s ON s.user_id=u.id WHERE r.user_id=auth.uid() AND r.role='platform_owner' AND u.email='avrid.agency@gmail.com' AND u.email_confirmed_at IS NOT NULL AND s.session_id::text=auth.jwt()->>'session_id' AND s.revoked_at IS NULL)
$$;

ALTER TABLE public.profiles ADD COLUMN first_name text NOT NULL DEFAULT '', ADD COLUMN last_name text NOT NULL DEFAULT '';
CREATE OR REPLACE FUNCTION public.guard_profile() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF length(NEW.full_name)>100 OR length(NEW.first_name)>50 OR length(NEW.last_name)>50 OR length(NEW.phone)>30 OR length(NEW.email)>255 OR NEW.date_of_birth>current_date THEN RAISE EXCEPTION 'Invalid profile'; END IF;
IF TG_OP='UPDATE' AND current_user NOT IN ('postgres','service_role','supabase_admin') AND (NEW.email IS DISTINCT FROM OLD.email OR NEW.account_type IS DISTINCT FROM OLD.account_type) THEN RAISE EXCEPTION 'Account identity cannot be changed'; END IF;
RETURN NEW; END $$;

CREATE OR REPLACE FUNCTION public.sync_auth_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE app jsonb; b uuid; kind text;
BEGIN
kind=CASE WHEN NEW.raw_user_meta_data->>'account_type'='business' THEN 'business' ELSE 'individual' END;
INSERT INTO public.profiles(id,full_name,first_name,last_name,email,phone,date_of_birth,account_type) VALUES(NEW.id,left(coalesce(nullif(NEW.raw_user_meta_data->>'full_name',''),NEW.raw_user_meta_data->>'name',''),100),left(coalesce(NEW.raw_user_meta_data->>'first_name',''),50),left(coalesce(NEW.raw_user_meta_data->>'last_name',''),50),coalesce(NEW.email,''),left(coalesce(NEW.raw_user_meta_data->>'phone',''),30),CASE WHEN coalesce(NEW.raw_user_meta_data->>'date_of_birth','') ~ '^\d{4}-\d{2}-\d{2}$' THEN (NEW.raw_user_meta_data->>'date_of_birth')::date ELSE NULL END,kind)
ON CONFLICT(id) DO UPDATE SET email=excluded.email,full_name=CASE WHEN profiles.full_name='' THEN excluded.full_name ELSE profiles.full_name END,first_name=CASE WHEN profiles.first_name='' THEN excluded.first_name ELSE profiles.first_name END,last_name=CASE WHEN profiles.last_name='' THEN excluded.last_name ELSE profiles.last_name END,phone=CASE WHEN profiles.phone='' THEN excluded.phone ELSE profiles.phone END,date_of_birth=coalesce(profiles.date_of_birth,excluded.date_of_birth);
IF TG_OP='INSERT' AND kind='business' THEN
INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'business_owner') ON CONFLICT DO NOTHING;
app=NEW.raw_user_meta_data->'business_application';
IF app IS NULL OR jsonb_typeof(app)<>'object' OR length(btrim(coalesce(app->>'name',''))) NOT BETWEEN 1 AND 150 OR length(btrim(coalesce(app->>'address',''))) NOT BETWEEN 1 AND 500 OR length(coalesce(app->>'registration_number',''))>100 OR length(coalesce(app->>'tax_number',''))>100 OR length(coalesce(app->>'nis',''))>100 OR length(coalesce(app->>'ai',''))>100 OR coalesce(app->>'legal_status','') NOT IN ('auto_entrepreneur','sole_trader','eurl','sarl','spa','spas','snc','scs','sca','groupement') THEN RAISE EXCEPTION 'Invalid business application'; END IF;
INSERT INTO public.businesses(owner_id,name,category,description,address,wilaya_id,city,phone,email,status) VALUES(NEW.id,btrim(app->>'name'),app->>'category','',btrim(app->>'address'),(app->>'wilaya_id')::int,app->>'city',app->>'phone',app->>'email','pending') RETURNING id INTO b;
INSERT INTO public.business_details(business_id,legal_status,registration_number,tax_number,nis,ai,legal_information) VALUES(b,app->>'legal_status',coalesce(app->>'registration_number',''),coalesce(app->>'tax_number',''),coalesce(app->>'nis',''),coalesce(app->>'ai',''),'');
END IF;
IF NEW.email='avrid.agency@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'platform_owner') ON CONFLICT(user_id) DO UPDATE SET role='platform_owner'; END IF;
RETURN NEW; END $$;

CREATE OR REPLACE FUNCTION public.admin_business_status(_business uuid,_status text,_reason text DEFAULT '') RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
IF NOT public.is_platform_owner() THEN RAISE EXCEPTION 'Owner authorization required'; END IF;
IF _status NOT IN ('approved','rejected','suspended','deactivated') OR length(_reason)>1000 THEN RAISE EXCEPTION 'Invalid status'; END IF;
IF _status='approved' AND NOT EXISTS(SELECT 1 FROM public.business_files f JOIN public.businesses b ON b.id=f.business_id JOIN storage.objects o ON o.name=f.path AND o.bucket_id='business-documents' WHERE f.business_id=_business AND f.kind='document' AND split_part(f.path,'/',1)=b.owner_id::text AND split_part(f.path,'/',2)=b.id::text AND o.metadata->>'mimetype' IN ('application/pdf','image/jpeg','image/png')) THEN RAISE EXCEPTION 'Official activity proof required before approval'; END IF;
UPDATE public.businesses SET status=_status,rejection_reason=_reason WHERE id=_business;
INSERT INTO public.admin_audit(actor_id,action,business_id) VALUES(auth.uid(),_status,_business);
END $$;

CREATE TABLE public.business_registration_attempts (key text PRIMARY KEY, started_at timestamptz NOT NULL DEFAULT now(), attempts integer NOT NULL DEFAULT 0);
GRANT ALL ON public.business_registration_attempts TO service_role;
ALTER TABLE public.business_registration_attempts ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.reserve_business_registration(_key text,_limit integer,_seconds integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE n integer; BEGIN
INSERT INTO public.business_registration_attempts(key,attempts) VALUES(_key,1) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN business_registration_attempts.started_at<now()-make_interval(secs=>_seconds) THEN 1 ELSE business_registration_attempts.attempts+1 END,started_at=CASE WHEN business_registration_attempts.started_at<now()-make_interval(secs=>_seconds) THEN now() ELSE business_registration_attempts.started_at END RETURNING attempts INTO n;
RETURN n<=_limit; END $$;
REVOKE ALL ON FUNCTION public.reserve_business_registration(text,integer,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_business_registration(text,integer,integer) TO service_role;