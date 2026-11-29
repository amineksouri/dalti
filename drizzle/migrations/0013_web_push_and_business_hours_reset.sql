CREATE TABLE public.push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  lang text NOT NULL DEFAULT 'fr',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_subs_read ON public.push_subscriptions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY push_subs_delete ON public.push_subscriptions FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.push_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES public.tickets(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  kind text NOT NULL CHECK (kind IN ('soon30','soon5','turn','recall')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','skipped','cancelled')),
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);
CREATE UNIQUE INDEX push_events_once ON public.push_events(ticket_id, kind) WHERE kind <> 'recall';
CREATE INDEX push_events_pending ON public.push_events(status) WHERE status = 'pending';
GRANT ALL ON public.push_events TO service_role;
ALTER TABLE public.push_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.business_open_at(_id uuid, _at timestamptz)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  WITH l AS (SELECT (_at AT TIME ZONE 'Africa/Algiers') AS ts)
  SELECT coalesce(
    (SELECT NOT h.closed AND (h.all_day OR CASE
        WHEN h.opens_at < h.closes_at THEN l.ts::time >= h.opens_at AND l.ts::time < h.closes_at
        ELSE l.ts::time >= h.opens_at
      END)
     FROM public.business_hours h WHERE h.business_id=_id AND h.weekday=extract(dow FROM l.ts)),
    extract(hour FROM l.ts) >= 7 AND extract(hour FROM l.ts) < 19)
  OR coalesce(
    (SELECT NOT h.closed AND NOT h.all_day AND h.opens_at >= h.closes_at AND l.ts::time < h.closes_at
     FROM public.business_hours h WHERE h.business_id=_id AND h.weekday=extract(dow FROM l.ts - interval '1 day')), false)
  FROM l
$$;

CREATE OR REPLACE FUNCTION public.business_open(_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$ SELECT public.business_open_at(_id, now()) $$;

CREATE OR REPLACE FUNCTION public.sync_business_session(_id uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE q public.queue_state; local_day date := (now() AT TIME ZONE 'Africa/Algiers')::date; must_reset boolean;
BEGIN
  SELECT * INTO q FROM public.queue_state WHERE business_id=_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  must_reset := NOT public.business_open_at(_id, now())
    OR EXISTS (SELECT 1 FROM generate_series(greatest(q.updated_at, now()-interval '8 days'), now(), interval '10 minutes') s WHERE NOT public.business_open_at(_id, s))
    OR (q.business_day < local_day AND NOT EXISTS (SELECT 1 FROM generate_series(now()-interval '7 days', now(), interval '30 minutes') s WHERE NOT public.business_open_at(_id, s)));
  IF NOT must_reset THEN RETURN; END IF;
  IF q.last_number = 0 AND q.current_number = 0 AND NOT EXISTS (SELECT 1 FROM public.tickets WHERE business_id=_id AND status IN ('waiting','called','skipped')) THEN
    IF q.business_day < local_day THEN UPDATE public.queue_state SET business_day=local_day WHERE business_id=_id; END IF;
    RETURN;
  END IF;
  UPDATE public.tickets SET status='expired' WHERE business_id=_id AND status IN ('waiting','called','skipped');
  UPDATE public.push_events e SET status='cancelled' FROM public.tickets t WHERE e.ticket_id=t.id AND t.business_id=_id AND e.status='pending';
  UPDATE public.queue_state SET last_number=0, current_number=0, business_day=local_day, updated_at=now() WHERE business_id=_id;
END $$;

CREATE OR REPLACE FUNCTION public.reset_business_queues()
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE b uuid; BEGIN FOR b IN SELECT business_id FROM public.queue_state LOOP PERFORM public.sync_business_session(b); END LOOP; END $$;

CREATE OR REPLACE FUNCTION public.enqueue_ticket_pushes(_business uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE r record; k text;
BEGIN
  UPDATE public.push_events e SET status='cancelled' FROM public.tickets t
   WHERE e.ticket_id=t.id AND t.business_id=_business AND e.status='pending' AND t.status NOT IN ('waiting','called');
  FOR r IN
    SELECT id, user_id, status, (pos-1)*3 AS minutes FROM (
      SELECT t.*, CASE WHEN t.status='waiting' THEN row_number() OVER (PARTITION BY t.status ORDER BY queue_order, created_at) ELSE 1 END AS pos
      FROM public.tickets t WHERE t.business_id=_business AND t.status IN ('waiting','called')) x
    WHERE source='online' AND user_id IS NOT NULL
  LOOP
    k := CASE WHEN r.status='called' THEN 'turn' WHEN r.minutes<=5 THEN 'soon5' WHEN r.minutes<=30 THEN 'soon30' END;
    CONTINUE WHEN k IS NULL;
    IF EXISTS (SELECT 1 FROM public.push_events WHERE ticket_id=r.id AND kind=k) THEN CONTINUE; END IF;
    INSERT INTO public.push_events(ticket_id,user_id,kind) VALUES (r.id,r.user_id,k) ON CONFLICT (ticket_id,kind) WHERE kind<>'recall' DO NOTHING;
    INSERT INTO public.push_events(ticket_id,user_id,kind,status)
      SELECT r.id, r.user_id, lk, 'skipped' FROM unnest(CASE k WHEN 'turn' THEN ARRAY['soon5','soon30'] WHEN 'soon5' THEN ARRAY['soon30'] ELSE ARRAY[]::text[] END) lk
      ON CONFLICT (ticket_id,kind) WHERE kind<>'recall' DO NOTHING;
    UPDATE public.push_events SET status='skipped' WHERE ticket_id=r.id AND status='pending'
      AND kind = ANY (CASE k WHEN 'turn' THEN ARRAY['soon5','soon30'] WHEN 'soon5' THEN ARRAY['soon30'] ELSE ARRAY[]::text[] END);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.create_ticket(_business uuid, _source text DEFAULT 'online'::text)
RETURNS tickets LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$ DECLARE b public.businesses; q public.queue_state; t public.tickets; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF _source NOT IN ('online','manual') THEN RAISE EXCEPTION 'Invalid source'; END IF;
 SELECT * INTO b FROM public.businesses WHERE id=_business;
 IF NOT FOUND OR NOT public.business_has_access(_business) THEN RAISE EXCEPTION 'Business unavailable or subscription inactive'; END IF;
 IF _source='manual' AND NOT public.owns_business(_business,true) THEN RAISE EXCEPTION 'Business ownership required'; END IF;
 PERFORM public.sync_business_session(_business);
 IF NOT public.business_open(_business) THEN RAISE EXCEPTION 'This business is currently closed'; END IF;
 SELECT * INTO q FROM public.queue_state WHERE business_id=_business FOR UPDATE;
 IF q.paused THEN RAISE EXCEPTION 'Queue paused'; END IF;
 IF _source='online' AND EXISTS(SELECT 1 FROM public.tickets WHERE business_id=_business AND user_id=auth.uid() AND created_at>now()-interval '10 seconds') THEN RAISE EXCEPTION 'Please wait before booking again'; END IF;
 UPDATE public.queue_state SET last_number=last_number+1,updated_at=now() WHERE business_id=_business RETURNING * INTO q;
 INSERT INTO public.tickets(business_id,agency_id,agency_name,wilaya,city,service_type,ticket_number,queue_order,user_id,source) VALUES(_business,_business::text,b.name,b.wilaya_id::text,b.city,b.category,q.last_number,q.last_number,CASE WHEN _source='online' THEN auth.uid() ELSE NULL END,_source) RETURNING * INTO t;
 PERFORM public.enqueue_ticket_pushes(_business);
 RETURN t; END $function$;

CREATE OR REPLACE FUNCTION public.queue_action(_business uuid, _action text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$ DECLARE q public.queue_state; t public.tickets; BEGIN
 IF NOT public.owns_business(_business,true) OR NOT public.business_has_access(_business) THEN RAISE EXCEPTION 'Authorized active business owner required'; END IF;
 IF _action NOT IN ('next','serve','skip','recall','pause') THEN RAISE EXCEPTION 'Invalid action'; END IF;
 PERFORM public.sync_business_session(_business);
 SELECT * INTO q FROM public.queue_state WHERE business_id=_business FOR UPDATE;
 IF _action='pause' THEN UPDATE public.queue_state SET paused=NOT paused,updated_at=now() WHERE business_id=_business; RETURN; END IF;
 IF q.paused THEN RAISE EXCEPTION 'Queue paused'; END IF;
 IF _action='serve' THEN UPDATE public.tickets SET status='served' WHERE business_id=_business AND status='called';
 ELSIF _action='next' THEN SELECT * INTO t FROM public.tickets WHERE business_id=_business AND status='waiting' ORDER BY queue_order,created_at LIMIT 1 FOR UPDATE; IF FOUND THEN UPDATE public.tickets SET status='served' WHERE business_id=_business AND status='called'; UPDATE public.tickets SET status='called',counter=coalesce(counter,'Counter 1') WHERE id=t.id; UPDATE public.queue_state SET current_number=t.ticket_number,updated_at=now() WHERE business_id=_business; END IF;
 ELSIF _action='skip' THEN SELECT * INTO t FROM public.tickets WHERE business_id=_business AND status='waiting' ORDER BY queue_order,created_at LIMIT 1 FOR UPDATE; IF FOUND THEN UPDATE public.tickets SET status='skipped' WHERE id=t.id; END IF;
 ELSIF _action='recall' THEN SELECT * INTO t FROM public.tickets WHERE business_id=_business AND status='skipped' ORDER BY created_at DESC LIMIT 1 FOR UPDATE; IF FOUND THEN UPDATE public.tickets SET status='waiting',queue_order=coalesce((SELECT min(queue_order)-1 FROM public.tickets WHERE business_id=_business AND status='waiting'),t.ticket_number) WHERE id=t.id;
   IF t.source='online' AND t.user_id IS NOT NULL THEN INSERT INTO public.push_events(ticket_id,user_id,kind) VALUES (t.id,t.user_id,'recall'); END IF; END IF;
 END IF;
 INSERT INTO public.notifications(user_id,ticket_id,kind) SELECT user_id,id,'called' FROM public.tickets WHERE business_id=_business AND status='called' AND source='online' AND user_id IS NOT NULL ON CONFLICT DO NOTHING;
 INSERT INTO public.notifications(user_id,ticket_id,kind) SELECT user_id,id,'approaching' FROM (SELECT *,row_number() OVER(ORDER BY queue_order,created_at) AS pos FROM public.tickets WHERE business_id=_business AND status='waiting') x WHERE pos<=3 AND source='online' AND user_id IS NOT NULL ON CONFLICT DO NOTHING;
 PERFORM public.enqueue_ticket_pushes(_business);
 UPDATE public.queue_state SET updated_at=now() WHERE business_id=_business;
 END $function$;

REVOKE EXECUTE ON FUNCTION public.sync_business_session(uuid), public.enqueue_ticket_pushes(uuid), public.reset_business_queues(), public.business_open_at(uuid,timestamptz) FROM PUBLIC, anon, authenticated;