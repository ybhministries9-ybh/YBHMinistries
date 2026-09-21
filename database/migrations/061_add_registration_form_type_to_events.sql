-- Adds the registration form an event's "Enroll Now" button links to.
-- One of: 'contact' (/contact/getintouch), 'student' (/contact/student-form),
-- 'worship24' (/contact/worship24). Selected as a radio group in the admin
-- event editor, and only meaningful when registration_enabled is true.

SET search_path = public, pg_catalog;

ALTER TABLE events
  ADD COLUMN IF NOT EXISTS registration_form_type VARCHAR(20) NOT NULL DEFAULT 'contact';

-- Reject unknown values at the database level.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'events_registration_form_type_check'
  ) THEN
    ALTER TABLE events
      ADD CONSTRAINT events_registration_form_type_check
      CHECK (registration_form_type IN ('contact', 'student', 'worship24'));
  END IF;
END
$$;

-- Preserve existing behaviour: before this column existed, the "Enroll Now"
-- button always navigated to the HMS student form, so events that already have
-- registration switched on keep pointing there. New events default to 'contact'.
UPDATE events
SET registration_form_type = 'student'
WHERE registration_enabled = true
  AND registration_form_type = 'contact';
