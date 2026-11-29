CREATE OR REPLACE FUNCTION public.cleanup_account_data(_user uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE account_kind text;
BEGIN
 IF EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_user AND role='platform_owner') THEN RAISE EXCEPTION 'Owner account cannot be deleted'; END IF;
 SELECT account_type INTO account_kind FROM public.profiles WHERE id=_user;
 IF account_kind IS NULL OR account_kind NOT IN ('individual','business') THEN RAISE EXCEPTION 'Valid account type required'; END IF;
 DELETE FROM public.notifications WHERE user_id=_user OR ticket_id IN (SELECT id FROM public.tickets WHERE user_id=_user OR (account_kind='business' AND business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user)));
 DELETE FROM public.tickets WHERE user_id=_user OR (account_kind='business' AND business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user));
 IF account_kind='business' THEN
   DELETE FROM public.admin_audit WHERE business_id IN (SELECT id FROM public.businesses WHERE owner_id=_user);
   DELETE FROM public.businesses WHERE owner_id=_user;
 END IF;
END $function$;

CREATE OR REPLACE FUNCTION public.guard_profile()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$ BEGIN
IF length(NEW.full_name)>100 OR length(NEW.first_name)>50 OR length(NEW.last_name)>50 OR length(NEW.phone)>30 OR length(NEW.email)>255 OR NEW.date_of_birth>current_date THEN RAISE EXCEPTION 'Invalid profile'; END IF;
IF TG_OP='UPDATE' AND current_user NOT IN ('postgres','service_role','supabase_admin') AND (NEW.email IS DISTINCT FROM OLD.email OR NEW.account_type IS DISTINCT FROM OLD.account_type) THEN RAISE EXCEPTION 'Account identity cannot be changed'; END IF;
RETURN NEW; END $function$;