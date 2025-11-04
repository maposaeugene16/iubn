-- Function to automatically add verified mentors to all clubs
CREATE OR REPLACE FUNCTION public.auto_add_mentor_to_clubs()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only proceed if mentor is being verified (is_verified changed to true)
  IF NEW.is_verified = true AND (TG_OP = 'INSERT' OR OLD.is_verified = false) THEN
    -- Get the user_id for this mentor
    INSERT INTO club_memberships (club_id, user_id, status)
    SELECT 
      bc.id,
      NEW.user_id,
      'approved'
    FROM business_clubs bc
    WHERE bc.is_active = true
    ON CONFLICT (club_id, user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-add mentors to clubs when verified
DROP TRIGGER IF EXISTS trigger_auto_add_mentor_to_clubs ON mentors;
CREATE TRIGGER trigger_auto_add_mentor_to_clubs
  AFTER INSERT OR UPDATE OF is_verified ON mentors
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_add_mentor_to_clubs();

-- Function to add existing verified mentors when new club is created
CREATE OR REPLACE FUNCTION public.auto_add_mentors_to_new_club()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only proceed if club is active
  IF NEW.is_active = true AND (TG_OP = 'INSERT' OR OLD.is_active = false) THEN
    -- Add all verified mentors to this new club
    INSERT INTO club_memberships (club_id, user_id, status)
    SELECT 
      NEW.id,
      m.user_id,
      'approved'
    FROM mentors m
    WHERE m.is_verified = true
    ON CONFLICT (club_id, user_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger to auto-add mentors when new club is created
DROP TRIGGER IF EXISTS trigger_auto_add_mentors_to_new_club ON business_clubs;
CREATE TRIGGER trigger_auto_add_mentors_to_new_club
  AFTER INSERT OR UPDATE OF is_active ON business_clubs
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_add_mentors_to_new_club();

-- Add unique constraint to prevent duplicate memberships
ALTER TABLE club_memberships DROP CONSTRAINT IF EXISTS club_memberships_club_id_user_id_key;
ALTER TABLE club_memberships ADD CONSTRAINT club_memberships_club_id_user_id_key UNIQUE (club_id, user_id);