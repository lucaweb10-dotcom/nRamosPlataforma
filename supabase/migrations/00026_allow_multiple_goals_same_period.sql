-- Migration: Allow multiple goals in the same month/period for company and sales goals
-- Created at: 2026-03-24
-- Description: Drops unique constraints that restricted one goal per month and replaces them with non-unique indexes for performance. Keeps the existing single-dashboard-goal behavior via triggers.

begin;

-- 1) Drop unique constraints that enforce single goal per month/period
alter table public.company_goals
  drop constraint if exists company_goals_company_id_month_key;

alter table public.sales_goals
  drop constraint if exists sales_goals_company_id_seller_id_month_key;

-- 2) Add non-unique indexes to keep queries fast
create index if not exists idx_company_goals_company_id_month
  on public.company_goals(company_id, month);

create index if not exists idx_sales_goals_company_id_seller_id_month
  on public.sales_goals(company_id, seller_id, month);

commit;
