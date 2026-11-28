ALTER TABLE public.business_details
  ADD COLUMN nis text NOT NULL DEFAULT '',
  ADD COLUMN ai text NOT NULL DEFAULT '';

ALTER TABLE public.business_details DROP CONSTRAINT business_details_legal_status_check;
ALTER TABLE public.business_details
  ADD CONSTRAINT business_details_legal_status_check CHECK (legal_status IN (
    'auto_entrepreneur','sole_trader','eurl','sarl','spa','spas','snc','scs','sca','groupement',
    'company','artisan','regulated_profession','other'
  ));
ALTER TABLE public.business_details
  ADD CONSTRAINT business_details_nis_check CHECK (length(nis) <= 100),
  ADD CONSTRAINT business_details_ai_check CHECK (length(ai) <= 100);

CREATE OR REPLACE FUNCTION public.validate_legal_information()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF length(NEW.registration_number) > 100
    OR length(NEW.tax_number) > 100
    OR length(NEW.nis) > 100
    OR length(NEW.ai) > 100
    OR length(NEW.legal_information) > 3000 THEN
    RAISE EXCEPTION 'Invalid legal information';
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.sync_auth_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  app jsonb;
  b uuid;
  kind text;
BEGIN
  kind = CASE WHEN NEW.raw_user_meta_data->>'account_type' = 'business' THEN 'business' ELSE 'individual' END;

  INSERT INTO public.profiles(id, full_name, email, phone, date_of_birth, account_type)
  VALUES(
    NEW.id,
    left(coalesce(nullif(NEW.raw_user_meta_data->>'full_name', ''), NEW.raw_user_meta_data->>'name', ''), 100),
    coalesce(NEW.email, ''),
    left(coalesce(NEW.raw_user_meta_data->>'phone', ''), 30),
    CASE
      WHEN coalesce(NEW.raw_user_meta_data->>'date_of_birth', '') ~ '^\d{4}-\d{2}-\d{2}$'
      THEN (NEW.raw_user_meta_data->>'date_of_birth')::date
      ELSE NULL
    END,
    kind
  )
  ON CONFLICT(id) DO UPDATE SET
    email = excluded.email,
    full_name = CASE WHEN profiles.full_name = '' THEN excluded.full_name ELSE profiles.full_name END,
    phone = CASE WHEN profiles.phone = '' THEN excluded.phone ELSE profiles.phone END,
    date_of_birth = coalesce(profiles.date_of_birth, excluded.date_of_birth);

  IF TG_OP = 'INSERT' AND kind = 'business' THEN
    INSERT INTO public.user_roles(user_id, role) VALUES(NEW.id, 'business_owner') ON CONFLICT DO NOTHING;
    app = NEW.raw_user_meta_data->'business_application';

    IF app IS NULL
      OR jsonb_typeof(app) <> 'object'
      OR length(btrim(coalesce(app->>'name', ''))) NOT BETWEEN 1 AND 150
      OR length(btrim(coalesce(app->>'address', ''))) NOT BETWEEN 1 AND 500
      OR length(coalesce(app->>'registration_number', '')) > 100
      OR length(coalesce(app->>'tax_number', '')) > 100
      OR length(coalesce(app->>'nis', '')) > 100
      OR length(coalesce(app->>'ai', '')) > 100
      OR coalesce(app->>'legal_status', '') NOT IN (
        'auto_entrepreneur','sole_trader','eurl','sarl','spa','spas','snc','scs','sca','groupement'
      ) THEN
      RAISE EXCEPTION 'Invalid business application';
    END IF;

    INSERT INTO public.businesses(owner_id, name, category, description, address, wilaya_id, city, phone, email, status)
    VALUES(
      NEW.id,
      btrim(app->>'name'),
      app->>'category',
      '',
      btrim(app->>'address'),
      (app->>'wilaya_id')::int,
      app->>'city',
      app->>'phone',
      app->>'email',
      'pending'
    ) RETURNING id INTO b;

    INSERT INTO public.business_details(
      business_id, legal_status, registration_number, tax_number, nis, ai, legal_information
    ) VALUES(
      b,
      app->>'legal_status',
      coalesce(app->>'registration_number', ''),
      coalesce(app->>'tax_number', ''),
      coalesce(app->>'nis', ''),
      coalesce(app->>'ai', ''),
      ''
    );
  END IF;

  IF NEW.email = 'avrid.agency@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role)
    VALUES(NEW.id, 'platform_owner')
    ON CONFLICT(user_id) DO UPDATE SET role = 'platform_owner';
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_business_status(
  _business uuid,
  _status text,
  _reason text DEFAULT ''
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Owner authorization required';
  END IF;
  IF _status NOT IN ('approved', 'rejected', 'suspended', 'deactivated') OR length(_reason) > 1000 THEN
    RAISE EXCEPTION 'Invalid status';
  END IF;
  IF _status = 'approved' AND NOT EXISTS(
    SELECT 1 FROM public.business_files WHERE business_id = _business AND kind = 'document'
  ) THEN
    RAISE EXCEPTION 'Official activity proof required before approval';
  END IF;

  UPDATE public.businesses
  SET status = _status, rejection_reason = _reason
  WHERE id = _business;

  INSERT INTO public.admin_audit(actor_id, action, business_id)
  VALUES(auth.uid(), _status, _business);
END;
$$;