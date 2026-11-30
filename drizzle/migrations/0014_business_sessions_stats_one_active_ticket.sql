ALTER TABLE public.queue_state ADD COLUMN IF NOT EXISTS session_started_at timestamptz NOT NULL DEFAULT now();

CREATE OR REPLACE FUNCTION public.sync_business_session(_id uuid)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE q public.queue_state; local_day date := (now() AT TIME ZONE 'Africa/Algiers')::date; must_reset boolean;
BEGIN
  SELECT * INTO q FROM public.queue_state WHERE business_id=_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  must_reset := NOT public.business_open_at(_id, now())
    OR EXISTS (SELECT 1 FROM generate_series(greatest(q.updated_at, now()-interval '8 days'), now(), interval '10 minutes') s WHERE NOT public.business_open_at(_id, s))
    OR (q.business_day < local_day AND NOT EXISTS (SELECT 1 FROM generate_series(now()-interval '7 days', now(), interval '30 minutes') s WHERE NOT public.business_open_at(_id, s)));
  IF NOT must_reset THEN RETURN; END IF;
  IF q.last_number = 0 AND q.current_number = 0 AND NOT EXISTS (SELECT 1 FROM public.tickets WHERE business_id=_id AND created_at>=q.session_started_at) THEN
    IF q.business_day < local_day THEN UPDATE public.queue_state SET business_day=local_day WHERE business_id=_id; END IF;
    RETURN;
  END IF;
  UPDATE public.tickets SET status='expired' WHERE business_id=_id AND status IN ('waiting','called','skipped');
  UPDATE public.push_events e SET status='cancelled' FROM public.tickets t WHERE e.ticket_id=t.id AND t.business_id=_id AND e.status='pending';
  UPDATE public.queue_state SET last_number=0, current_number=0, business_day=local_day, session_started_at=now(), updated_at=now() WHERE business_id=_id;
END $function$;

CREATE OR REPLACE FUNCTION public.create_ticket(_business uuid, _source text DEFAULT 'online'::text)
 RETURNS tickets LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE b public.businesses; q public.queue_state; t public.tickets; BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF _source NOT IN ('online','manual') THEN RAISE EXCEPTION 'Invalid source'; END IF;
 SELECT * INTO b FROM public.businesses WHERE id=_business;
 IF NOT FOUND OR NOT public.business_has_access(_business) THEN RAISE EXCEPTION 'Business unavailable or subscription inactive'; END IF;
 IF _source='manual' AND NOT public.owns_business(_business,true) THEN RAISE EXCEPTION 'Business ownership required'; END IF;
 PERFORM public.sync_business_session(_business);
 IF NOT public.business_open(_business) THEN RAISE EXCEPTION 'This business is currently closed'; END IF;
 SELECT * INTO q FROM public.queue_state WHERE business_id=_business FOR UPDATE;
 IF q.paused THEN RAISE EXCEPTION 'Queue paused'; END IF;
 IF _source='online' AND EXISTS(SELECT 1 FROM public.tickets WHERE business_id=_business AND user_id=auth.uid() AND status IN ('waiting','called','skipped')) THEN RAISE EXCEPTION 'activeTicketExists'; END IF;
 UPDATE public.queue_state SET last_number=last_number+1,updated_at=now() WHERE business_id=_business RETURNING * INTO q;
 INSERT INTO public.tickets(business_id,agency_id,agency_name,wilaya,city,service_type,ticket_number,queue_order,user_id,source) VALUES(_business,_business::text,b.name,b.wilaya_id::text,b.city,b.category,q.last_number,q.last_number,CASE WHEN _source='online' THEN auth.uid() ELSE NULL END,_source) RETURNING * INTO t;
 PERFORM public.enqueue_ticket_pushes(_business);
 RETURN t; END $function$;

CREATE OR REPLACE FUNCTION public.queue_summary(_business uuid)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$ SELECT CASE WHEN public.business_visible(_business) OR public.owns_business(_business,true) OR public.is_platform_owner() THEN jsonb_build_object('current_number',q.current_number,'paused',q.paused,'session_started_at',q.session_started_at,'numbers',coalesce((SELECT jsonb_agg(ticket_number ORDER BY queue_order,created_at) FROM public.tickets WHERE business_id=_business AND status='waiting'),'[]'::jsonb),'open',public.business_open(_business)) ELSE NULL END FROM public.queue_state q WHERE business_id=_business $function$;

CREATE OR REPLACE FUNCTION public.business_stats(_business uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE s timestamptz; BEGIN
 IF NOT (public.owns_business(_business,true) OR public.is_platform_owner()) THEN RAISE EXCEPTION 'Business ownership required'; END IF;
 PERFORM public.sync_business_session(_business);
 SELECT session_started_at INTO s FROM public.queue_state WHERE business_id=_business;
 RETURN jsonb_build_object(
  'total_booked',(SELECT count(*) FROM public.tickets WHERE business_id=_business AND source='online'),
  'today_booked',(SELECT count(*) FROM public.tickets WHERE business_id=_business AND source='online' AND created_at>=s),
  'today_served',(SELECT count(*) FROM public.tickets WHERE business_id=_business AND source='online' AND status='served' AND created_at>=s));
END $function$;
REVOKE EXECUTE ON FUNCTION public.business_stats(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.business_stats(uuid) TO authenticated;