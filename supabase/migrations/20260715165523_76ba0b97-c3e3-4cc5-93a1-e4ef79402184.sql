
CREATE TABLE public.tickets (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ticket_number INTEGER NOT NULL,
  agency_id TEXT NOT NULL,
  agency_name TEXT NOT NULL,
  wilaya TEXT NOT NULL,
  city TEXT NOT NULL,
  service_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'waiting',
  source TEXT NOT NULL DEFAULT 'online',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.tickets TO authenticated;
GRANT SELECT ON public.tickets TO anon;
GRANT ALL ON public.tickets TO service_role;

ALTER TABLE public.tickets ENABLE ROW LEVEL SECURITY;

-- Queue info is inherently public (queue numbers on display boards)
CREATE POLICY "Anyone can view tickets" ON public.tickets
  FOR SELECT USING (true);

CREATE POLICY "Users can create own tickets" ON public.tickets
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own tickets" ON public.tickets
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX tickets_agency_id_idx ON public.tickets(agency_id);
CREATE INDEX tickets_user_id_idx ON public.tickets(user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.tickets;
ALTER TABLE public.tickets REPLICA IDENTITY FULL;
