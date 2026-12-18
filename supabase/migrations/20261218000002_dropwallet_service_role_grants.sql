-- Service role must be able to write DropWallet-owned tables from API routes / bots.
GRANT ALL ON TABLE public.drops TO service_role;
GRANT ALL ON TABLE public.drop_user_reports TO service_role;
GRANT ALL ON TABLE public.user_drop_passports TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drop_user_reports TO authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_drop_passports TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_drops_within_radius(TEXT, TEXT, BOOLEAN, DOUBLE PRECISION) TO anon, authenticated, service_role;
