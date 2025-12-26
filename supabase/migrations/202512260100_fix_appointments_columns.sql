-- Add missing columns to appointments table to match frontend expectations
ALTER TABLE public.appointments 
  ADD COLUMN IF NOT EXISTS doctor_name text,
  ADD COLUMN IF NOT EXISTS purpose text,
  ADD COLUMN IF NOT EXISTS location text,
  ADD COLUMN IF NOT EXISTS reminder_enabled boolean default false;

-- Make doctor column nullable since we're using doctor_name now
ALTER TABLE public.appointments ALTER COLUMN doctor DROP NOT NULL;

-- Copy data from doctor to doctor_name if doctor_name is null
UPDATE public.appointments 
SET doctor_name = doctor 
WHERE doctor_name IS NULL AND doctor IS NOT NULL;
