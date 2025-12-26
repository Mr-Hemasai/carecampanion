-- Fix doctor column constraint in appointments table
ALTER TABLE public.appointments ALTER COLUMN doctor DROP NOT NULL;
