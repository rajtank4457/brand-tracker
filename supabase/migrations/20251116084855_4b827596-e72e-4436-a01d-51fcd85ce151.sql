-- Create enum for sentiment types
CREATE TYPE public.sentiment_type AS ENUM ('positive', 'neutral', 'negative');

-- Create enum for platform types
CREATE TYPE public.platform_type AS ENUM ('twitter', 'facebook', 'instagram', 'linkedin', 'youtube', 'web', 'news');

-- Create brands table
CREATE TABLE public.brands (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create mentions table
CREATE TABLE public.mentions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  brand_id UUID NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  platform platform_type NOT NULL,
  content TEXT NOT NULL,
  sentiment sentiment_type,
  sentiment_score DECIMAL(3,2),
  author TEXT,
  source_url TEXT,
  engagement_count INTEGER DEFAULT 0,
  reach INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mentions ENABLE ROW LEVEL SECURITY;

-- Create policies for brands
CREATE POLICY "Users can view their own brands" 
ON public.brands 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own brands" 
ON public.brands 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own brands" 
ON public.brands 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own brands" 
ON public.brands 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create policies for mentions
CREATE POLICY "Users can view mentions for their brands" 
ON public.mentions 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM public.brands 
    WHERE brands.id = mentions.brand_id 
    AND brands.user_id = auth.uid()
  )
);

CREATE POLICY "Users can create mentions for their brands" 
ON public.mentions 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.brands 
    WHERE brands.id = mentions.brand_id 
    AND brands.user_id = auth.uid()
  )
);

CREATE POLICY "Users can update mentions for their brands" 
ON public.mentions 
FOR UPDATE 
USING (
  EXISTS (
    SELECT 1 FROM public.brands 
    WHERE brands.id = mentions.brand_id 
    AND brands.user_id = auth.uid()
  )
);

CREATE POLICY "Users can delete mentions for their brands" 
ON public.mentions 
FOR DELETE 
USING (
  EXISTS (
    SELECT 1 FROM public.brands 
    WHERE brands.id = mentions.brand_id 
    AND brands.user_id = auth.uid()
  )
);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_brands_updated_at
BEFORE UPDATE ON public.brands
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for mentions table
ALTER PUBLICATION supabase_realtime ADD TABLE public.mentions;