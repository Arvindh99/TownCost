CREATE TABLE public.price_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  check_id uuid NOT NULL,
  city_name text NOT NULL,
  city_state text NOT NULL,
  question_id text NOT NULL,
  category text NOT NULL,
  option_index smallint NOT NULL,
  option_count smallint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT price_answers_unique_question_per_check UNIQUE (check_id, question_id),
  CONSTRAINT price_answers_option_count_valid CHECK (option_count BETWEEN 2 AND 20),
  CONSTRAINT price_answers_option_index_valid CHECK (option_index >= 0 AND option_index < option_count)
);

CREATE INDEX price_answers_category_city_idx ON public.price_answers (category, city_name, city_state);

GRANT ALL ON public.price_answers TO service_role;

ALTER TABLE public.price_answers ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_price_answers_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_price_answers_updated_at
BEFORE UPDATE ON public.price_answers
FOR EACH ROW
EXECUTE FUNCTION public.set_price_answers_updated_at();

CREATE OR REPLACE FUNCTION public.get_city_price_leaderboard()
RETURNS TABLE (
  category text,
  city_name text,
  city_state text,
  score numeric,
  answer_count integer,
  check_count integer
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT
    pa.category,
    pa.city_name,
    pa.city_state,
    ROUND(AVG((pa.option_index::numeric / (pa.option_count - 1)) * 100), 2) AS score,
    COUNT(*)::integer AS answer_count,
    COUNT(DISTINCT pa.check_id)::integer AS check_count
  FROM public.price_answers AS pa
  GROUP BY pa.category, pa.city_name, pa.city_state
  ORDER BY pa.category, score ASC, pa.city_name ASC;
$$;

REVOKE ALL ON FUNCTION public.get_city_price_leaderboard() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_city_price_leaderboard() TO anon, authenticated, service_role;