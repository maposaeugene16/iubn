-- Create storage bucket for company documents
INSERT INTO storage.buckets (id, name, public) VALUES ('company-documents', 'company-documents', false);

-- Create policies for company documents bucket
CREATE POLICY "Users can upload their own company documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'company-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can view their own company documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'company-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Admins can view all company documents" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'company-documents' AND (has_role(auth.uid(), 'super_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role)));

CREATE POLICY "Users can update their own company documents" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'company-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own company documents" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'company-documents' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Add company document fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN company_document_url TEXT,
ADD COLUMN company_document_name TEXT,
ADD COLUMN company_verification_status TEXT DEFAULT 'pending',
ADD COLUMN company_verification_notes TEXT;