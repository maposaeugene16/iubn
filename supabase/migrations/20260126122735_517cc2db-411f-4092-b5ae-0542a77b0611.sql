-- Add new columns to profiles table for university, age, and gender
ALTER TABLE public.profiles 
ADD COLUMN university text,
ADD COLUMN university_other text,
ADD COLUMN age integer,
ADD COLUMN gender text;

-- Update the handle_new_user function to include the new fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  INSERT INTO public.profiles (user_id, first_name, last_name, business_tier, university, university_other, age, gender)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'first_name',
    NEW.raw_user_meta_data ->> 'last_name',
    NEW.raw_user_meta_data ->> 'business_tier',
    NEW.raw_user_meta_data ->> 'university',
    NEW.raw_user_meta_data ->> 'university_other',
    (NEW.raw_user_meta_data ->> 'age')::integer,
    NEW.raw_user_meta_data ->> 'gender'
  );
  RETURN NEW;
END;
$function$;