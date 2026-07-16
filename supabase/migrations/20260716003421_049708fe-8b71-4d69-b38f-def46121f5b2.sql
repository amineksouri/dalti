DROP POLICY IF EXISTS "Users can update own tickets" ON public.tickets;
CREATE POLICY "Anyone can update tickets" ON public.tickets FOR UPDATE USING (true) WITH CHECK (true);
GRANT UPDATE ON public.tickets TO anon;