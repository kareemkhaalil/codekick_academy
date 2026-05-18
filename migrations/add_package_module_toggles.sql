-- Add module toggles to packages table
ALTER TABLE packages 
ADD COLUMN IF NOT EXISTS module_courses_enabled BOOLEAN DEFAULT TRUE,
ADD COLUMN IF NOT EXISTS module_live_enabled BOOLEAN DEFAULT TRUE;

COMMENT ON COLUMN packages.module_courses_enabled IS 'Toggle to enable/disable the courses section within this package';
COMMENT ON COLUMN packages.module_live_enabled IS 'Toggle to enable/disable the live sessions/timetable section within this package';
