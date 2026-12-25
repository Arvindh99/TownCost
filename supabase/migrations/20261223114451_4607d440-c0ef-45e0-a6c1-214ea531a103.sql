CREATE TABLE public.survey_questions (
  id text PRIMARY KEY,
  category text NOT NULL CHECK (category IN ('Housing', 'Groceries', 'Getting around', 'Home utilities', 'Phone & internet', 'Household supplies')),
  prompt_template text NOT NULL CHECK (length(trim(prompt_template)) > 0),
  detail text,
  sort_order integer NOT NULL DEFAULT 100,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
GRANT SELECT ON public.survey_questions TO anon, authenticated;
GRANT ALL ON public.survey_questions TO service_role;
ALTER TABLE public.survey_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read active survey questions" ON public.survey_questions
  FOR SELECT TO anon, authenticated USING (is_active);
CREATE INDEX survey_questions_active_order_idx ON public.survey_questions (is_active, sort_order, id);

CREATE TABLE public.survey_question_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id text NOT NULL REFERENCES public.survey_questions(id) ON DELETE CASCADE,
  option_index smallint NOT NULL CHECK (option_index >= 0),
  option_text text NOT NULL CHECK (length(trim(option_text)) > 0),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (question_id, option_index)
);
GRANT SELECT ON public.survey_question_options TO anon, authenticated;
GRANT ALL ON public.survey_question_options TO service_role;
ALTER TABLE public.survey_question_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read options for active questions" ON public.survey_question_options
  FOR SELECT TO anon, authenticated USING (
    EXISTS (
      SELECT 1 FROM public.survey_questions
      WHERE survey_questions.id = survey_question_options.question_id
        AND survey_questions.is_active
    )
  );

CREATE OR REPLACE FUNCTION public.set_survey_content_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_survey_questions_updated_at
BEFORE UPDATE ON public.survey_questions
FOR EACH ROW EXECUTE FUNCTION public.set_survey_content_updated_at();

CREATE TRIGGER set_survey_question_options_updated_at
BEFORE UPDATE ON public.survey_question_options
FOR EACH ROW EXECUTE FUNCTION public.set_survey_content_updated_at();

INSERT INTO public.survey_questions (id, category, prompt_template, detail, sort_order) VALUES
  ('2bhk-rent', 'Housing', 'What is the current monthly rent for an unfurnished 2BHK home of about 800–1,000 sq ft in your neighbourhood in {{city}}?', 'Include rent only. Do not include maintenance charges, electricity or a security deposit.', 10),
  ('single-room-rent', 'Housing', 'What is the current monthly rent for one private room with an attached bathroom in a shared home in {{city}}?', 'Choose the rent for one room without meals, furniture, electricity or brokerage.', 20),
  ('apartment-maintenance', 'Housing', 'How much is the monthly residents’ maintenance charge for a 2BHK flat with lift and security in {{city}}?', 'Use the amount charged by the housing society, excluding rent, electricity and water tanker bills.', 30),
  ('milk-one-litre', 'Groceries', 'What did you pay for one 1-litre packet of toned milk at a local shop in {{city}} this week?', 'Choose the retail price of regular toned milk, not full-cream, organic or subscription milk.', 40),
  ('onions-one-kg', 'Groceries', 'What did you pay for 1 kg of ordinary loose onions in {{city}} this week?', 'Use the price at your usual vegetable market or grocery shop, not a premium organic variety.', 50),
  ('rice-one-kg', 'Groceries', 'What did you pay for 1 kg of regular raw rice for daily meals in {{city}} this week?', 'Choose your usual non-basmati rice, bought loose or in a standard packet.', 60),
  ('auto-five-km', 'Getting around', 'What would you pay for a 5 km auto-rickshaw ride during normal daytime hours in {{city}} this week?', 'Use the regular metered or locally agreed fare, without night charges, surge pricing or waiting time.', 70),
  ('bus-five-km', 'Getting around', 'What is the adult fare for a one-way, roughly 5 km journey on a regular non-AC city bus in {{city}} this week?', 'Choose a standard public bus ticket, not an AC, express or private tourist service.', 80),
  ('petrol-one-litre', 'Getting around', 'What is the pump price of 1 litre of regular petrol in {{city}} this week?', 'Choose regular unleaded petrol, not premium or power petrol.', 90),
  ('electricity-2bhk', 'Home utilities', 'What is the current monthly electricity bill for a 2BHK home in {{city}} with a fridge, fans and lights, but no air-conditioner?', 'Use your most recent monthly bill for two adults, including fixed charges and taxes.', 100),
  ('lpg-cylinder', 'Home utilities', 'What did you pay for one 14.2 kg domestic LPG cylinder refill in {{city}} this week?', 'Use the amount before any subsidy is credited, including delivery but excluding a new connection or deposit.', 110),
  ('water-can', 'Home utilities', 'What did you pay for one 20-litre drinking-water can delivered to your home in {{city}} this week?', 'Choose a refill using your own can. Exclude a refundable container deposit.', 120),
  ('broadband-100mbps', 'Phone & internet', 'What is the monthly bill for a 100 Mbps unlimited home broadband plan in {{city}}?', 'Include taxes. Exclude OTT subscriptions, TV channels, installation charges and a router deposit.', 130),
  ('prepaid-28-days', 'Phone & internet', 'How much does a 28-day prepaid mobile plan with 1.5 GB data per day and unlimited calls cost in {{city}} this week?', 'Choose the recharge price for one number, excluding add-on data packs and annual plans.', 140),
  ('one-gb-topup', 'Phone & internet', 'What did a 1 GB mobile data top-up for your existing prepaid plan cost in {{city}} this week?', 'Choose a data-only add-on pack, not a new base plan or a postpaid bill.', 150),
  ('cooking-oil', 'Household supplies', 'What did you pay for one 1-litre pouch of ordinary sunflower cooking oil in {{city}} this week?', 'Choose a standard refined sunflower oil pouch, not cold-pressed, organic or imported oil.', 160),
  ('detergent-one-kg', 'Household supplies', 'What did you pay for a 1 kg packet of regular laundry detergent powder in {{city}} this week?', 'Use your usual mass-market brand and exclude liquid detergent and combo-pack discounts.', 170),
  ('bath-soap', 'Household supplies', 'What did you pay for a pack of four standard 100 g bathing soaps in {{city}} this week?', 'Choose a regular mass-market soap multipack, not a premium, handmade or medicated soap.', 180);

INSERT INTO public.survey_question_options (question_id, option_index, option_text) VALUES
  ('2bhk-rent', 0, '₹10,000 or less'), ('2bhk-rent', 1, '₹10,001–₹20,000'), ('2bhk-rent', 2, '₹20,001–₹30,000'), ('2bhk-rent', 3, '₹30,001–₹45,000'), ('2bhk-rent', 4, '₹45,001–₹60,000'), ('2bhk-rent', 5, 'More than ₹60,000'),
  ('single-room-rent', 0, '₹5,000 or less'), ('single-room-rent', 1, '₹5,001–₹8,000'), ('single-room-rent', 2, '₹8,001–₹12,000'), ('single-room-rent', 3, '₹12,001–₹18,000'), ('single-room-rent', 4, '₹18,001–₹25,000'), ('single-room-rent', 5, 'More than ₹25,000'),
  ('apartment-maintenance', 0, 'No separate maintenance charge'), ('apartment-maintenance', 1, 'Up to ₹1,000'), ('apartment-maintenance', 2, '₹1,001–₹2,000'), ('apartment-maintenance', 3, '₹2,001–₹3,500'), ('apartment-maintenance', 4, '₹3,501–₹5,000'), ('apartment-maintenance', 5, 'More than ₹5,000'),
  ('milk-one-litre', 0, '₹50 or less'), ('milk-one-litre', 1, '₹51–₹55'), ('milk-one-litre', 2, '₹56–₹60'), ('milk-one-litre', 3, '₹61–₹65'), ('milk-one-litre', 4, '₹66–₹70'), ('milk-one-litre', 5, 'More than ₹70'),
  ('onions-one-kg', 0, '₹20 or less'), ('onions-one-kg', 1, '₹21–₹30'), ('onions-one-kg', 2, '₹31–₹40'), ('onions-one-kg', 3, '₹41–₹50'), ('onions-one-kg', 4, '₹51–₹60'), ('onions-one-kg', 5, 'More than ₹60'),
  ('rice-one-kg', 0, '₹35 or less'), ('rice-one-kg', 1, '₹36–₹45'), ('rice-one-kg', 2, '₹46–₹55'), ('rice-one-kg', 3, '₹56–₹65'), ('rice-one-kg', 4, '₹66–₹80'), ('rice-one-kg', 5, 'More than ₹80'),
  ('auto-five-km', 0, '₹60 or less'), ('auto-five-km', 1, '₹61–₹80'), ('auto-five-km', 2, '₹81–₹100'), ('auto-five-km', 3, '₹101–₹125'), ('auto-five-km', 4, '₹126–₹150'), ('auto-five-km', 5, 'More than ₹150'),
  ('bus-five-km', 0, '₹5 or less'), ('bus-five-km', 1, '₹6–₹10'), ('bus-five-km', 2, '₹11–₹15'), ('bus-five-km', 3, '₹16–₹20'), ('bus-five-km', 4, '₹21–₹30'), ('bus-five-km', 5, 'More than ₹30'),
  ('petrol-one-litre', 0, 'Below ₹95'), ('petrol-one-litre', 1, '₹95–₹99.99'), ('petrol-one-litre', 2, '₹100–₹104.99'), ('petrol-one-litre', 3, '₹105–₹109.99'), ('petrol-one-litre', 4, '₹110–₹114.99'), ('petrol-one-litre', 5, '₹115 or more'),
  ('electricity-2bhk', 0, '₹500 or less'), ('electricity-2bhk', 1, '₹501–₹1,000'), ('electricity-2bhk', 2, '₹1,001–₹1,500'), ('electricity-2bhk', 3, '₹1,501–₹2,000'), ('electricity-2bhk', 4, '₹2,001–₹3,000'), ('electricity-2bhk', 5, 'More than ₹3,000'),
  ('lpg-cylinder', 0, '₹750 or less'), ('lpg-cylinder', 1, '₹751–₹800'), ('lpg-cylinder', 2, '₹801–₹850'), ('lpg-cylinder', 3, '₹851–₹900'), ('lpg-cylinder', 4, '₹901–₹950'), ('lpg-cylinder', 5, 'More than ₹950'),
  ('water-can', 0, '₹40 or less'), ('water-can', 1, '₹41–₹60'), ('water-can', 2, '₹61–₹80'), ('water-can', 3, '₹81–₹100'), ('water-can', 4, '₹101–₹130'), ('water-can', 5, 'More than ₹130'),
  ('broadband-100mbps', 0, '₹400 or less'), ('broadband-100mbps', 1, '₹401–₹500'), ('broadband-100mbps', 2, '₹501–₹600'), ('broadband-100mbps', 3, '₹601–₹700'), ('broadband-100mbps', 4, '₹701–₹850'), ('broadband-100mbps', 5, 'More than ₹850'),
  ('prepaid-28-days', 0, '₹250 or less'), ('prepaid-28-days', 1, '₹251–₹299'), ('prepaid-28-days', 2, '₹300–₹349'), ('prepaid-28-days', 3, '₹350–₹399'), ('prepaid-28-days', 4, '₹400–₹449'), ('prepaid-28-days', 5, '₹450 or more'),
  ('one-gb-topup', 0, '₹15 or less'), ('one-gb-topup', 1, '₹16–₹19'), ('one-gb-topup', 2, '₹20–₹25'), ('one-gb-topup', 3, '₹26–₹30'), ('one-gb-topup', 4, '₹31–₹40'), ('one-gb-topup', 5, 'More than ₹40'),
  ('cooking-oil', 0, '₹100 or less'), ('cooking-oil', 1, '₹101–₹120'), ('cooking-oil', 2, '₹121–₹140'), ('cooking-oil', 3, '₹141–₹160'), ('cooking-oil', 4, '₹161–₹180'), ('cooking-oil', 5, 'More than ₹180'),
  ('detergent-one-kg', 0, '₹80 or less'), ('detergent-one-kg', 1, '₹81–₹100'), ('detergent-one-kg', 2, '₹101–₹120'), ('detergent-one-kg', 3, '₹121–₹140'), ('detergent-one-kg', 4, '₹141–₹160'), ('detergent-one-kg', 5, 'More than ₹160'),
  ('bath-soap', 0, '₹100 or less'), ('bath-soap', 1, '₹101–₹125'), ('bath-soap', 2, '₹126–₹150'), ('bath-soap', 3, '₹151–₹175'), ('bath-soap', 4, '₹176–₹200'), ('bath-soap', 5, 'More than ₹200');