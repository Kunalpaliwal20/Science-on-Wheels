-- The School table is introduced by the stable-school-identity migration after
-- the original server-only RLS allow-list. Keep its browser access denied too.
ALTER TABLE public."School" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."School" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."School" TO postgres;
CREATE POLICY browser_deny ON public."School" AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
