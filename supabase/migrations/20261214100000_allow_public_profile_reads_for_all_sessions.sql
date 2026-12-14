-- Published member profiles are intentionally public content.
-- Keep RLS enabled and the explicit anon/authenticated SELECT policy, but do not
-- require MFA merely to read a published profile when a visitor is signed in.
-- This table has no authenticated INSERT, UPDATE, or DELETE grants/policies.
DROP POLICY IF EXISTS "Require AAL2 and verified provider for published profile access"
ON public.member_public_profiles;
