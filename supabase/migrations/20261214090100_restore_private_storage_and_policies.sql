-- Current clients resolve legacy URLs and new object paths using signed reads.
UPDATE storage.buckets SET public = false WHERE id = 'chat-media' AND public;

-- Retire the permissive policies that the legacy repair scripts could re-create.
-- Keep the scoped policies from 20261025164218 and the newer consent checks.
DROP POLICY IF EXISTS "Service role can select fcm tokens" ON public.user_fcm_tokens;
DROP POLICY IF EXISTS "Users can insert fcm tokens" ON public.user_fcm_tokens;
DROP POLICY IF EXISTS "Users can insert notifications" ON public.notifications;
REVOKE TRUNCATE, REFERENCES, TRIGGER ON public.user_fcm_tokens, public.notifications FROM authenticated;
