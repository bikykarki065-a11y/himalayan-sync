
CREATE TABLE public.site_config (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  config_key text NOT NULL UNIQUE,
  config_value text NOT NULL DEFAULT '',
  config_group text NOT NULL DEFAULT 'general',
  label text NOT NULL DEFAULT '',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.site_config ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read config" ON public.site_config FOR SELECT USING (true);
CREATE POLICY "Admins can insert config" ON public.site_config FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update config" ON public.site_config FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete config" ON public.site_config FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER update_site_config_updated_at
BEFORE UPDATE ON public.site_config
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default config
INSERT INTO public.site_config (config_key, config_value, config_group, label) VALUES
  ('payment_stripe_url', 'https://stripe.com', 'payment', 'Stripe Payment URL'),
  ('payment_paypal_url', 'https://paypal.com', 'payment', 'PayPal Payment URL'),
  ('payment_bank_details', 'Contact us for bank transfer details', 'payment', 'Bank Transfer Info'),
  ('social_facebook', 'https://facebook.com/himalayansynctreks', 'social', 'Facebook'),
  ('social_instagram', 'https://instagram.com/himalayansynctreks', 'social', 'Instagram'),
  ('social_youtube', 'https://youtube.com/@himalayansynctreks', 'social', 'YouTube'),
  ('contact_primary_phone', '9847211887', 'contact', 'Primary Phone (Sales)'),
  ('contact_support_phone', '9700980135', 'contact', 'Support Phone'),
  ('contact_email', 'info@himalayansynctreks.com', 'contact', 'Email'),
  ('contact_address', 'Thamel, Kathmandu, Nepal 44600', 'contact', 'Address');
