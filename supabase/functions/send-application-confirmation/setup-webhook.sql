-- ==========================================================
-- Database Webhook: career_applications INSERT -> Edge Function
-- Run in Supabase SQL Editor after deploying the function.
-- ==========================================================

-- 1. Insert the pg_net extension (used by Supabase Database Webhooks)
CREATE EXTENSION IF NOT EXISTS pg_net;

-- 2. Create the trigger function that calls the Edge Function
CREATE OR REPLACE FUNCTION public.notify_career_application()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  fn_url TEXT;
  webhook_secret TEXT;
BEGIN
  -- Resolve function URL from Supabase project URL
  fn_url := 'https://' || current_setting('app.settings.supabase_url', true) || '/functions/v1/send-application-confirmation';

  -- Fallback: derive from the request host when the GUC is not set
  IF fn_url IS NULL OR fn_url LIKE '%/null%' THEN
    fn_url := 'https://' || split_part(current_setting('request.headers', true)::json->>'host', ',', 1) || '/functions/v1/send-application-confirmation';
  END IF;

  webhook_secret := current_setting('app.settings.webhook_secret', true);

  PERFORM net.http_post(
    url := fn_url,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-webhook-secret', COALESCE(webhook_secret, '')
    ),
    body := jsonb_build_object('record', to_jsonb(NEW))
  );

  RETURN NEW;
END;
$$;

-- 3. Attach trigger to career_applications
DROP TRIGGER IF EXISTS on_career_application_created ON public.career_applications;
CREATE TRIGGER on_career_application_created
  AFTER INSERT ON public.career_applications
  FOR EACH ROW EXECUTE FUNCTION public.notify_career_application();

-- ==========================================================
-- IMPORTANT: Set these before the trigger fires, or emails fail.
-- In Supabase SQL Editor:
--   ALTER DATABASE postgres SET app.settings.supabase_url = 'https://<project-ref>.supabase.co';
--   ALTER DATABASE postgres SET app.settings.webhook_secret = '<same-as-WEBHOOK_SECRET>';
-- Or configure the Database Webhook in the dashboard with the secret header.
-- ==========================================================