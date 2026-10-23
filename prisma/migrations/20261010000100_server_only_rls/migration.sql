-- Supabase is PostgreSQL storage only. JWT accounts remain in the Express API.
-- Explicit allow-list covers every application table in the canonical schema.
-- Do not add public certificate policies: verification goes through the API.
DO $$
DECLARE table_name text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY[
    'User','Experiment','Event','EventRegistration','ExperimentSession','QuizQuestion',
    'QuizAttempt','Feedback','Notification','Game','GameScore','GameAttempt',
    'UserGamification','ActivityEvent','UserPresence','AnalyticsConfig','ReportSnapshot',
    'Participant','ProgramExperiment','ReadinessCheck','Attendance','ClassroomLog',
    'SessionParticipant','LearningResource','LearningAssignment','AssignmentSubmission',
    'Certificate','Announcement','MessageDelivery'
  ] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated, service_role', table_name);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.%I TO postgres', table_name);
    EXECUTE format('CREATE POLICY browser_deny ON public.%I AS RESTRICTIVE FOR ALL TO anon, authenticated USING (false) WITH CHECK (false)', table_name);
  END LOOP;
END $$;

-- Applies to subsequent objects created by the migration owner. Repeat for any
-- different migration role; future application tables also need explicit RLS.
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;
REVOKE ALL ON TABLE public._prisma_migrations FROM PUBLIC, anon, authenticated, service_role;
