-- DropWallet Japan owned schema (applied remotely as dropwallet_drops_schema_v2).
-- Keep this file as the repo source of truth. Shared hub tables must not be dropped.

CREATE EXTENSION IF NOT EXISTS postgis WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.drops (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source_id UUID NULL REFERENCES public.crawl_sources(id) ON DELETE SET NULL,
  source_url TEXT NOT NULL,
  source_url_hash TEXT NOT NULL,
  external_id TEXT NULL,
  title_ja TEXT NOT NULL,
  title_en TEXT NULL,
  title_ko TEXT NULL,
  summary_ja TEXT NULL,
  summary_en TEXT NULL,
  summary_ko TEXT NULL,
  brand_ja TEXT NULL,
  brand_en TEXT NULL,
  brand_ko TEXT NULL,
  category_key TEXT NOT NULL DEFAULT 'tokyo_popups',
  tokyo_area_code TEXT NULL REFERENCES public.tokyo_areas(code),
  venue_name_ja TEXT NULL,
  address TEXT NULL,
  latitude DOUBLE PRECISION NULL,
  longitude DOUBLE PRECISION NULL,
  location extensions.geography(POINT, 4326) NULL,
  price_min_jpy BIGINT NULL,
  price_max_jpy BIGINT NULL,
  entry_method TEXT NOT NULL DEFAULT 'walk_in'
    CHECK (entry_method IN ('raffle','fcfs','numbered_ticket','booking','reservation','walk_in')),
  stock_status TEXT NOT NULL DEFAULT 'upcoming'
    CHECK (stock_status IN ('live','upcoming','low_stock','sold_out','ended')),
  release_at TIMESTAMPTZ NULL,
  ends_at TIMESTAMPTZ NULL,
  official_image_url TEXT NULL,
  official_portal_url TEXT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  last_checked_at TIMESTAMPTZ NULL,
  etag TEXT NULL,
  last_modified TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  collected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT drops_source_url_hash_unique UNIQUE (source_url_hash)
);

CREATE INDEX IF NOT EXISTS idx_drops_category ON public.drops (category_key);
CREATE INDEX IF NOT EXISTS idx_drops_stock ON public.drops (stock_status);
CREATE INDEX IF NOT EXISTS idx_drops_area ON public.drops (tokyo_area_code);
CREATE INDEX IF NOT EXISTS idx_drops_location ON public.drops USING GIST (location);

CREATE OR REPLACE FUNCTION public.drops_set_location()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, extensions
AS $$
BEGIN
  IF NEW.latitude IS NOT NULL AND NEW.longitude IS NOT NULL THEN
    NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::extensions.geography;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_drops_set_location ON public.drops;
CREATE TRIGGER trg_drops_set_location
BEFORE INSERT OR UPDATE OF latitude, longitude ON public.drops
FOR EACH ROW EXECUTE FUNCTION public.drops_set_location();

CREATE TABLE IF NOT EXISTS public.drop_user_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  drop_id UUID NOT NULL REFERENCES public.drops(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  report_type TEXT NOT NULL DEFAULT 'sold_out'
    CHECK (report_type IN ('sold_out','ticket_ended')),
  note TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT drop_user_reports_unique UNIQUE (drop_id, user_id)
);

CREATE OR REPLACE FUNCTION public.trg_drop_soldout_report_fn()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE report_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO report_count
  FROM public.drop_user_reports
  WHERE drop_id = NEW.drop_id AND report_type IN ('sold_out','ticket_ended');
  IF report_count >= 3 THEN
    UPDATE public.drops
    SET stock_status = 'sold_out', updated_at = now()
    WHERE id = NEW.drop_id
      AND stock_status IS DISTINCT FROM 'sold_out'
      AND stock_status IS DISTINCT FROM 'ended';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_drop_soldout_report ON public.drop_user_reports;
CREATE TRIGGER trg_drop_soldout_report
AFTER INSERT ON public.drop_user_reports
FOR EACH ROW EXECUTE FUNCTION public.trg_drop_soldout_report_fn();

CREATE TABLE IF NOT EXISTS public.user_drop_passports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.app_users(id) ON DELETE CASCADE,
  drop_id UUID NOT NULL REFERENCES public.drops(id) ON DELETE CASCADE,
  torn_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  stamp_label TEXT NOT NULL DEFAULT 'COPPED!',
  xp_awarded INTEGER NOT NULL DEFAULT 150,
  checklist JSONB NOT NULL DEFAULT '[]'::jsonb,
  reminder_alarms JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT user_drop_passports_unique UNIQUE (user_id, drop_id)
);

CREATE OR REPLACE FUNCTION public.get_drops_within_radius(
  p_area_code TEXT,
  p_category_key TEXT DEFAULT NULL,
  p_include_sold_out BOOLEAN DEFAULT false,
  p_radius_meters DOUBLE PRECISION DEFAULT 10000.0
)
RETURNS TABLE (
  id UUID,
  title_ja TEXT,
  title_en TEXT,
  title_ko TEXT,
  brand_ja TEXT,
  brand_en TEXT,
  brand_ko TEXT,
  category_key TEXT,
  tokyo_area_code TEXT,
  venue_name_ja TEXT,
  source_url TEXT,
  official_image_url TEXT,
  entry_method TEXT,
  stock_status TEXT,
  price_min_jpy BIGINT,
  price_max_jpy BIGINT,
  release_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  distance_meters DOUBLE PRECISION
)
LANGUAGE sql
STABLE
SET search_path = public, extensions
AS $$
  WITH target_center AS (
    SELECT center_point FROM public.tokyo_areas WHERE code = p_area_code LIMIT 1
  )
  SELECT
    d.id, d.title_ja, d.title_en, d.title_ko,
    d.brand_ja, d.brand_en, d.brand_ko,
    d.category_key, d.tokyo_area_code, d.venue_name_ja,
    d.source_url, d.official_image_url,
    d.entry_method, d.stock_status,
    d.price_min_jpy, d.price_max_jpy,
    d.release_at, d.ends_at,
    d.latitude, d.longitude,
    ST_Distance(d.location, tc.center_point) AS distance_meters
  FROM public.drops d
  CROSS JOIN target_center tc
  WHERE d.stock_status <> 'ended'
    AND (p_include_sold_out OR d.stock_status <> 'sold_out')
    AND (p_category_key IS NULL OR d.category_key = p_category_key)
    AND (
      d.tokyo_area_code = p_area_code
      OR (d.location IS NOT NULL AND ST_DWithin(d.location, tc.center_point, p_radius_meters))
    )
  ORDER BY
    CASE d.stock_status WHEN 'live' THEN 0 WHEN 'low_stock' THEN 1 WHEN 'upcoming' THEN 2 ELSE 3 END,
    distance_meters ASC NULLS LAST,
    d.release_at ASC NULLS LAST;
$$;

ALTER TABLE public.drops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drop_user_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_drop_passports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS public_read_drops ON public.drops;
CREATE POLICY public_read_drops ON public.drops FOR SELECT USING (true);

DROP POLICY IF EXISTS owner_select_drop_user_reports ON public.drop_user_reports;
CREATE POLICY owner_select_drop_user_reports ON public.drop_user_reports
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS owner_insert_drop_user_reports ON public.drop_user_reports;
CREATE POLICY owner_insert_drop_user_reports ON public.drop_user_reports
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS owner_delete_drop_user_reports ON public.drop_user_reports;
CREATE POLICY owner_delete_drop_user_reports ON public.drop_user_reports
  FOR DELETE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS owner_select_user_drop_passports ON public.user_drop_passports;
CREATE POLICY owner_select_user_drop_passports ON public.user_drop_passports
  FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS owner_insert_user_drop_passports ON public.user_drop_passports;
CREATE POLICY owner_insert_user_drop_passports ON public.user_drop_passports
  FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS owner_update_user_drop_passports ON public.user_drop_passports;
CREATE POLICY owner_update_user_drop_passports ON public.user_drop_passports
  FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS owner_delete_user_drop_passports ON public.user_drop_passports;
CREATE POLICY owner_delete_user_drop_passports ON public.user_drop_passports
  FOR DELETE USING (auth.uid() = user_id);

GRANT SELECT ON public.drops TO anon, authenticated;
GRANT ALL ON TABLE public.drops TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.drop_user_reports TO authenticated, service_role;
GRANT ALL ON TABLE public.drop_user_reports TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_drop_passports TO authenticated, service_role;
GRANT ALL ON TABLE public.user_drop_passports TO service_role;
GRANT EXECUTE ON FUNCTION public.get_drops_within_radius(TEXT, TEXT, BOOLEAN, DOUBLE PRECISION) TO anon, authenticated, service_role;
