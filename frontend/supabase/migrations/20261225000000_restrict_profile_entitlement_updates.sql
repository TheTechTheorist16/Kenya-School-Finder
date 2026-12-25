-- Premium status is managed only by trusted server-side administration.
-- Signed-in users may read and create their own profile but cannot alter
-- is_premium or premium_expires_at through the public client.
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
REVOKE UPDATE ON TABLE public.profiles FROM anon, authenticated;

-- Inserts are limited to identity fields so clients cannot set entitlement
-- columns during first-profile creation either.
REVOKE INSERT ON TABLE public.profiles FROM authenticated;
GRANT INSERT (id, email) ON TABLE public.profiles TO authenticated;
