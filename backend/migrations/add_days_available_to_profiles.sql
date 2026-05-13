-- Add days_available array field to profiles table
-- This field stores the days of the week when a user is available for volunteering

ALTER TABLE public.profiles
ADD COLUMN days_available public.day_of_week[] DEFAULT NULL;

-- Add a comment to document the field
COMMENT ON COLUMN public.profiles.days_available IS 'Array of days when the user is available for volunteering activities';

-- Create an index for better query performance when filtering by availability
CREATE INDEX idx_profiles_days_available ON public.profiles USING GIN (days_available);