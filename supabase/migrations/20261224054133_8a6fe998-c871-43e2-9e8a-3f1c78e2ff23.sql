ALTER TABLE public.survey_questions ADD COLUMN frequency text NOT NULL DEFAULT 'weekly' CHECK (frequency IN ('weekly','monthly'));
UPDATE public.survey_questions SET frequency='monthly' WHERE category IN ('Housing','Home utilities','Phone & internet');
CREATE TABLE public.browser_participation (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), browser_id uuid NOT NULL, category text NOT NULL, frequency text NOT NULL CHECK (frequency IN ('weekly','monthly')), period_start date NOT NULL, check_id uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(browser_id,category,frequency,period_start));
GRANT ALL ON public.browser_participation TO service_role;
ALTER TABLE public.browser_participation ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Browser participation is private" ON public.browser_participation FOR SELECT TO anon,authenticated USING (false);
CREATE TRIGGER browser_participation_updated BEFORE UPDATE ON public.browser_participation FOR EACH ROW EXECUTE FUNCTION public.set_price_answers_updated_at();
CREATE FUNCTION public.save_browser_price_check(p_browser_id uuid,p_check_id uuid,p_city_name text,p_city_state text,p_answers jsonb) RETURNS integer LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE item record; q public.survey_questions%ROWTYPE; start_date date; existing uuid; saved_count integer := 0;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(p_browser_id::text,0));
 IF jsonb_array_length(p_answers) < 1 OR jsonb_array_length(p_answers)>6 THEN RAISE EXCEPTION 'Invalid answer count'; END IF;
 IF (SELECT count(DISTINCT s.category) FROM jsonb_to_recordset(p_answers) AS a(question_id text,option_index integer) JOIN public.survey_questions s ON s.id=a.question_id) <> jsonb_array_length(p_answers) THEN RAISE EXCEPTION 'Invalid categories'; END IF;
 FOR item IN SELECT * FROM jsonb_to_recordset(p_answers) AS a(question_id text,option_index integer) LOOP
  SELECT * INTO q FROM public.survey_questions WHERE id=item.question_id AND is_active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Inactive question'; END IF;
  start_date := date_trunc(CASE WHEN q.frequency='monthly' THEN 'month' ELSE 'week' END, now() AT TIME ZONE 'Asia/Kolkata')::date;
  SELECT check_id INTO existing FROM public.browser_participation WHERE browser_id=p_browser_id AND category=q.category AND frequency=q.frequency AND period_start=start_date;
  IF FOUND AND existing<>p_check_id THEN RAISE EXCEPTION 'Already submitted for this period'; END IF;
  IF FOUND THEN CONTINUE; END IF;
  IF item.option_index IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.survey_question_options WHERE question_id=q.id AND option_index=item.option_index) THEN RAISE EXCEPTION 'Invalid option'; END IF;
  INSERT INTO public.browser_participation(browser_id,category,frequency,period_start,check_id) VALUES(p_browser_id,q.category,q.frequency,start_date,p_check_id);
  IF item.option_index IS NOT NULL THEN
   INSERT INTO public.price_answers(check_id,city_name,city_state,question_id,category,option_index,option_count) VALUES(p_check_id,p_city_name,p_city_state,q.id,q.category,item.option_index,(SELECT count(*) FROM public.survey_question_options WHERE question_id=q.id)) ON CONFLICT(check_id,question_id) DO NOTHING;
   saved_count := saved_count+1;
  END IF;
 END LOOP;
 RETURN saved_count;
END; $$;
REVOKE ALL ON FUNCTION public.save_browser_price_check(uuid,uuid,text,text,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.save_browser_price_check(uuid,uuid,text,text,jsonb) TO service_role;