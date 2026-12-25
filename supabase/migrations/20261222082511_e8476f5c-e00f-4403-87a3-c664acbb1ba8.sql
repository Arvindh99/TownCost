CREATE POLICY "Individual answers are private"
ON public.price_answers
FOR SELECT
TO anon, authenticated
USING (false);

REVOKE EXECUTE ON FUNCTION public.get_city_price_leaderboard() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_city_price_leaderboard() TO service_role;