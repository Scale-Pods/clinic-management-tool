-- Enable RLS on all tables (safe to run even if already enabled)
ALTER TABLE IF EXISTS public.clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.vapi_call_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.hipaa_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.sms_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.sms_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.whatsapp_inbound ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.whatsapp_config ENABLE ROW LEVEL SECURITY;

-- Drop existing permissive policies first to avoid conflicts
DROP POLICY IF EXISTS "Enable read for anon" ON public.clinics;
DROP POLICY IF EXISTS "Enable read for anon" ON public.patients;
DROP POLICY IF EXISTS "Enable read for anon" ON public.appointments;
DROP POLICY IF EXISTS "Enable read for anon" ON public.campaigns;
DROP POLICY IF EXISTS "Enable read for anon" ON public.vapi_call_logs;
DROP POLICY IF EXISTS "Enable read for anon" ON public.hipaa_audit_logs;
DROP POLICY IF EXISTS "Enable read for anon" ON public.sessions;
DROP POLICY IF EXISTS "Enable read for anon" ON public.services;
DROP POLICY IF EXISTS "Enable read for anon" ON public.sms_config;
DROP POLICY IF EXISTS "Enable read for anon" ON public.sms_messages;
DROP POLICY IF EXISTS "Enable read for anon" ON public.whatsapp_messages;
DROP POLICY IF EXISTS "Enable read for anon" ON public.whatsapp_inbound;
DROP POLICY IF EXISTS "Enable read for anon" ON public.whatsapp_config;

-- Allow anon (unauthenticated) read access to all tables
CREATE POLICY "Enable read for anon" ON public.clinics
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.patients
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.appointments
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.campaigns
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.vapi_call_logs
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.hipaa_audit_logs
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.sessions
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.services
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.sms_config
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.sms_messages
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.whatsapp_messages
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.whatsapp_inbound
    FOR SELECT USING (true);

CREATE POLICY "Enable read for anon" ON public.whatsapp_config
    FOR SELECT USING (true);

-- Allow anon write access where needed
DROP POLICY IF EXISTS "Enable write for anon" ON public.patients;
DROP POLICY IF EXISTS "Enable write for anon" ON public.appointments;
DROP POLICY IF EXISTS "Enable write for anon" ON public.campaigns;
DROP POLICY IF EXISTS "Enable write for anon" ON public.vapi_call_logs;
DROP POLICY IF EXISTS "Enable write for anon" ON public.sms_messages;
DROP POLICY IF EXISTS "Enable write for anon" ON public.sms_config;
DROP POLICY IF EXISTS "Enable write for anon" ON public.whatsapp_messages;
DROP POLICY IF EXISTS "Enable write for anon" ON public.whatsapp_inbound;
DROP POLICY IF EXISTS "Enable write for anon" ON public.whatsapp_config;

CREATE POLICY "Enable write for anon" ON public.patients
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.appointments
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.campaigns
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.vapi_call_logs
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.sms_messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.sms_config
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.whatsapp_messages
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.whatsapp_inbound
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable write for anon" ON public.whatsapp_config
    FOR INSERT WITH CHECK (true);

-- Allow update for anon on needed tables
DROP POLICY IF EXISTS "Enable update for anon" ON public.patients;
DROP POLICY IF EXISTS "Enable update for anon" ON public.appointments;
DROP POLICY IF EXISTS "Enable update for anon" ON public.campaigns;
DROP POLICY IF EXISTS "Enable update for anon" ON public.clinics;
DROP POLICY IF EXISTS "Enable update for anon" ON public.sms_messages;
DROP POLICY IF EXISTS "Enable update for anon" ON public.sms_config;
DROP POLICY IF EXISTS "Enable update for anon" ON public.whatsapp_messages;
DROP POLICY IF EXISTS "Enable update for anon" ON public.whatsapp_inbound;
DROP POLICY IF EXISTS "Enable update for anon" ON public.whatsapp_config;

CREATE POLICY "Enable update for anon" ON public.patients
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.appointments
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.campaigns
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.clinics
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.sms_messages
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.sms_config
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.whatsapp_messages
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.whatsapp_inbound
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable update for anon" ON public.whatsapp_config
    FOR UPDATE USING (true) WITH CHECK (true);
