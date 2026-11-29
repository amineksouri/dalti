DO $m$ DECLARE def text; BEGIN
def := pg_get_functiondef('public.sync_auth_profile'::regproc);
def := replace(def, $$coalesce(NEW.raw_user_meta_data->>'first_name','')$$, $$coalesce(nullif(NEW.raw_user_meta_data->>'first_name',''),NEW.raw_user_meta_data->>'given_name','')$$);
def := replace(def, $$coalesce(NEW.raw_user_meta_data->>'last_name','')$$, $$coalesce(nullif(NEW.raw_user_meta_data->>'last_name',''),NEW.raw_user_meta_data->>'family_name','')$$);
EXECUTE def; END $m$;