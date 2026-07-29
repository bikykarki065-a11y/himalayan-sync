
-- Create bookings table
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL DEFAULT '',
  trek_name TEXT NOT NULL,
  trek_price_usd NUMERIC NOT NULL DEFAULT 0,
  trek_price_npr NUMERIC NOT NULL DEFAULT 0,
  travel_date DATE,
  travelers TEXT NOT NULL DEFAULT '1',
  special_requests TEXT DEFAULT '',
  payment_method TEXT NOT NULL DEFAULT 'whatsapp',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Anyone can submit a booking inquiry
CREATE POLICY "Anyone can create bookings"
ON public.bookings FOR INSERT
TO public
WITH CHECK (true);

-- Only authenticated users can view bookings
CREATE POLICY "Authenticated users can view bookings"
ON public.bookings FOR SELECT
TO authenticated
USING (true);

-- Only admins can update bookings
CREATE POLICY "Admins can update bookings"
ON public.bookings FOR UPDATE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can delete bookings
CREATE POLICY "Admins can delete bookings"
ON public.bookings FOR DELETE
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Timestamp trigger
CREATE TRIGGER update_bookings_updated_at
BEFORE UPDATE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
