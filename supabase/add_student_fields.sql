ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS student_id TEXT UNIQUE,
  ADD COLUMN IF NOT EXISTS mobile_number TEXT,
  ADD COLUMN IF NOT EXISTS department TEXT,
  ADD COLUMN IF NOT EXISTS year TEXT CHECK (year IN ('1st', '2nd', '3rd', '4th', '5th', '6th'));
