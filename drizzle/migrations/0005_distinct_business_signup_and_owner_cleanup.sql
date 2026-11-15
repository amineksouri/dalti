ALTER TABLE public.user_roles DROP CONSTRAINT IF EXISTS user_roles_role_check;
ALTER TABLE public.user_roles ADD CONSTRAINT user_roles_role_check CHECK (role IN ('platform_owner','business_owner'));
CREATE OR REPLACE FUNCTION public.guard_profile() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF length(NEW.full_name)>100 OR length(NEW.phone)>30 OR length(NEW.email)>255 OR NEW.date_of_birth>current_date THEN RAISE EXCEPTION 'Invalid profile'; END IF;
 IF TG_OP='UPDATE' AND current_user NOT IN ('postgres','service_role','supabase_admin') AND (NEW.email IS DISTINCT FROM OLD.email OR NEW.account_type IS DISTINCT FROM OLD.account_type) THEN RAISE EXCEPTION 'Account identity cannot be changed'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.sync_auth_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE app jsonb; b uuid; entry text; kind text;
BEGIN
 kind=CASE WHEN NEW.raw_user_meta_data->>'account_type'='business' THEN 'business' ELSE 'individual' END;
 INSERT INTO public.profiles(id,full_name,email,phone,date_of_birth,account_type) VALUES(NEW.id,left(coalesce(nullif(NEW.raw_user_meta_data->>'full_name',''),NEW.raw_user_meta_data->>'name',''),100),coalesce(NEW.email,''),left(coalesce(NEW.raw_user_meta_data->>'phone',''),30),CASE WHEN coalesce(NEW.raw_user_meta_data->>'date_of_birth','') ~ '^\d{4}-\d{2}-\d{2}$' THEN (NEW.raw_user_meta_data->>'date_of_birth')::date ELSE NULL END,kind)
 ON CONFLICT(id) DO UPDATE SET email=excluded.email,full_name=CASE WHEN profiles.full_name='' THEN excluded.full_name ELSE profiles.full_name END,phone=CASE WHEN profiles.phone='' THEN excluded.phone ELSE profiles.phone END,date_of_birth=coalesce(profiles.date_of_birth,excluded.date_of_birth);
 IF TG_OP='INSERT' AND kind='business' THEN
  INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'business_owner') ON CONFLICT DO NOTHING;
  app=NEW.raw_user_meta_data->'business_application';
  IF app IS NOT NULL THEN
   IF jsonb_typeof(app)<>'object' OR length(coalesce(app->>'name','')) NOT BETWEEN 1 AND 150 OR length(coalesce(app->>'services',''))>5000 OR length(coalesce(app->>'registration_number',''))>100 THEN RAISE EXCEPTION 'Invalid business application'; END IF;
   INSERT INTO public.businesses(owner_id,name,category,description,address,wilaya_id,city,phone,email,status) VALUES(NEW.id,app->>'name',app->>'category',coalesce(app->>'description',''),app->>'address',(app->>'wilaya_id')::int,app->>'city',app->>'phone',app->>'email','pending') RETURNING id INTO b;
   INSERT INTO public.business_details(business_id,legal_status,registration_number,tax_number,legal_information) VALUES(b,coalesce(app->>'legal_status','sole_trader'),coalesce(app->>'registration_number',''),coalesce(app->>'tax_number',''),coalesce(app->>'legal_information',''));
   FOREACH entry IN ARRAY string_to_array(coalesce(app->>'services',''),E'\n') LOOP
    IF btrim(entry)<>'' THEN INSERT INTO public.services(business_id,name,active) VALUES(b,btrim(entry),true); END IF;
   END LOOP;
  END IF;
 END IF;
 IF NEW.email='avrid.agency@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'platform_owner') ON CONFLICT(user_id) DO UPDATE SET role='platform_owner'; END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.cleanup_account_data(_user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user AND role='platform_owner') THEN RAISE EXCEPTION 'Owner account cannot be deleted'; END IF;
 DELETE FROM public.notifications WHERE user_id=_user OR ticket_id IN (SELECT id FROM public.tickets WHERE user_id=_user OR business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user));
 DELETE FROM public.tickets WHERE user_id=_user OR business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user);
 DELETE FROM public.admin_audit WHERE business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user);
 DELETE FROM public.businesses WHERE owner_id=_user;
END $$;
REVOKE ALL ON FUNCTION public.cleanup_account_data(uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.cleanup_account_data(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.enforce_business_account() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=NEW.owner_id AND account_type='business') THEN RAISE EXCEPTION 'Business account required'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER business_account_required BEFORE INSERT ON public.businesses FOR EACH ROW EXECUTE FUNCTION public.enforce_business_account();