ALTER TABLE public.adventures
  ADD COLUMN IF NOT EXISTS stripe_price_id text DEFAULT '',
  ADD COLUMN IF NOT EXISTS paypal_link text DEFAULT '',
  ADD COLUMN IF NOT EXISTS manual_payment_info text DEFAULT '';