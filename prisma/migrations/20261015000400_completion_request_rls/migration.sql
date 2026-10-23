ALTER TABLE public."CompletionRequest" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public."CompletionRequest" FROM PUBLIC, anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public."CompletionRequest" TO postgres;
CREATE POLICY browser_deny ON public."CompletionRequest" AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);
