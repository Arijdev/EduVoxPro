# send-application-confirmation

Supabase Edge Function that sends a Brevo confirmation email when a new row is inserted into `public.career_applications`.

## 1. Set secrets

```bash
supabase secrets set \
  BREVO_API_KEY=xkeysib-... \
  BREVO_TEMPLATE_ID=2 \
  SENDER_EMAIL=careers@eduvoxpro.in \
  SENDER_NAME="EduVoxPro Careers" \
  WEBHOOK_SECRET=<random-long-string>
```

## 2. Deploy

```bash
supabase functions deploy send-application-confirmation
```

## 3. Wire the database trigger

Run `setup-webhook.sql` in the Supabase SQL Editor, then set:

```sql
ALTER DATABASE postgres SET app.settings.supabase_url = 'https://<project-ref>.supabase.co';
ALTER DATABASE postgres SET app.settings.webhook_secret = '<same-as-WEBHOOK_SECRET>';
```

Alternatively, create a Database Webhook in the dashboard:
- Table: `public.career_applications`
- Events: `INSERT`
- URL: `https://<project-ref>.supabase.co/functions/v1/send-application-confirmation`
- HTTP headers: `x-webhook-secret: <WEBHOOK_SECRET>`

## Template params

The Brevo template must reference these `params` variables:
- `FULL_NAME`
- `ROLE_TITLE`
- `APPLICATION_ID`

## Notes

- Table name is `career_applications` (not `job_applications`).
- `BREVO_TEMPLATE_ID` must be the numeric ID (e.g. `2`), not the import URL.
- The API key is read from env only — never commit it.