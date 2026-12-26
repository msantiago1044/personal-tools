-- 1. Harden SECURITY DEFINER functions and search_path
ALTER FUNCTION public.get_monthly_budget_comparison(integer, integer)
  SECURITY INVOKER
  SET search_path = public, auth, pg_catalog;
REVOKE ALL ON FUNCTION public.get_monthly_budget_comparison(integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_monthly_budget_comparison(integer, integer) TO authenticated, service_role;

ALTER FUNCTION public.handle_new_user()
  SET search_path = public, auth, pg_catalog;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;

-- 2. Optimize all 44 RLS policies: wrap auth.uid() in (select auth.uid()), scope to authenticated, and add WITH CHECK on profiles UPDATE
-- 18 ALL policies (user_id)
ALTER POLICY "Users can CRUD their own accounts" ON public.accounts TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD asset valuations" ON public.asset_valuations TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own assets" ON public.assets TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own budgets" ON public.budgets TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own categories" ON public.categories TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own debt details" ON public.debt_details TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own grocery receipts" ON public.grocery_receipts TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Logs de revisión por usuario" ON public.hebrew_review_logs TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own snapshots" ON public.net_worth_snapshots TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own pantry consumptions" ON public.pantry_consumptions TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own pantry items" ON public.pantry_items TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own parasha progress" ON public.parasha_progress TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Marcadores de Pirkei Avot gestionados por el usuario" ON public.pirkei_avot_bookmarks TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Progreso de Pirkei Avot gestionado por el usuario" ON public.pirkei_avot_progress TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own tehilim progress" ON public.tehilim_progress TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can CRUD their own transactions" ON public.transactions TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Gestión de configuraciones por usuario" ON public.user_hebrew_block_settings TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Progreso de tarjetas por usuario" ON public.user_hebrew_card_progress TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);

-- 2 profiles policies (column: id)
ALTER POLICY "Users can view their own profile" ON public.profiles TO authenticated USING ((select auth.uid()) = id);
ALTER POLICY "Users can update their own profile" ON public.profiles TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);

-- 24 user_* policies (6 tables x SELECT/INSERT/UPDATE/DELETE)
ALTER POLICY "Users can view their own emotions" ON public.user_emotions TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own emotions" ON public.user_emotions TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own emotions" ON public.user_emotions TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own emotions" ON public.user_emotions TO authenticated USING ((select auth.uid()) = user_id);

ALTER POLICY "Users can view their own food records" ON public.user_food_records TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own food records" ON public.user_food_records TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own food records" ON public.user_food_records TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own food records" ON public.user_food_records TO authenticated USING ((select auth.uid()) = user_id);

ALTER POLICY "Users can view their own notes" ON public.user_notes TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own notes" ON public.user_notes TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own notes" ON public.user_notes TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own notes" ON public.user_notes TO authenticated USING ((select auth.uid()) = user_id);

ALTER POLICY "Users can view their own sleep records" ON public.user_sleep_records TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own sleep records" ON public.user_sleep_records TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own sleep records" ON public.user_sleep_records TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own sleep records" ON public.user_sleep_records TO authenticated USING ((select auth.uid()) = user_id);

ALTER POLICY "Users can view their own water records" ON public.user_water_records TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own water records" ON public.user_water_records TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own water records" ON public.user_water_records TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own water records" ON public.user_water_records TO authenticated USING ((select auth.uid()) = user_id);

ALTER POLICY "Users can view their own weather records" ON public.user_weather_records TO authenticated USING ((select auth.uid()) = user_id);
ALTER POLICY "Users can insert their own weather records" ON public.user_weather_records TO authenticated WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can update their own weather records" ON public.user_weather_records TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
ALTER POLICY "Users can delete their own weather records" ON public.user_weather_records TO authenticated USING ((select auth.uid()) = user_id);

-- 3. Add covering indexes for all 7 unindexed foreign keys
CREATE INDEX IF NOT EXISTS idx_asset_valuations_user_id ON public.asset_valuations (user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_category_id ON public.budgets (category_id);
CREATE INDEX IF NOT EXISTS idx_debt_details_account_id ON public.debt_details (account_id);
CREATE INDEX IF NOT EXISTS idx_hebrew_review_logs_card_id ON public.hebrew_review_logs (card_id);
CREATE INDEX IF NOT EXISTS idx_news_articles_source_id ON public.news_articles (source_id);
CREATE INDEX IF NOT EXISTS idx_user_hebrew_block_settings_block_id ON public.user_hebrew_block_settings (block_id);
CREATE INDEX IF NOT EXISTS idx_user_hebrew_card_progress_card_id ON public.user_hebrew_card_progress (card_id);
