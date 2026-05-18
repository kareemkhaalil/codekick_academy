-- Database Safeguards: maintenance triggers for hierarchy_junctions

-- Create function to clean up junctions when a parent is deleted
-- Note: Since this is a polymorphic table, we can't use simple FOREIGN KEY CASCADE 
-- for all parents/children without making the schema very complex.

CREATE OR REPLACE FUNCTION clean_orphaned_junctions()
RETURNS TRIGGER AS $$
BEGIN
    -- If parent_type matches what was deleted, remove the junction
    -- We'll apply this to levels, courses, and packages tables
    DELETE FROM hierarchy_junctions 
    WHERE parent_id = OLD.id AND parent_type = TG_ARGV[0];
    
    -- Also cleanup if it was a child (prevents child-less junctions)
    DELETE FROM hierarchy_junctions 
    WHERE child_id = OLD.id AND child_type = TG_ARGV[0];
    
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- level deletions
DROP TRIGGER IF EXISTS tr_cleanup_level_junctions ON levels;
CREATE TRIGGER tr_cleanup_level_junctions
AFTER DELETE ON levels
FOR EACH ROW EXECUTE FUNCTION clean_orphaned_junctions('level');

-- package deletions
DROP TRIGGER IF EXISTS tr_cleanup_package_junctions ON packages;
CREATE TRIGGER tr_cleanup_package_junctions
AFTER DELETE ON packages
FOR EACH ROW EXECUTE FUNCTION clean_orphaned_junctions('package');

-- course deletions
DROP TRIGGER IF EXISTS tr_cleanup_course_junctions ON courses;
CREATE TRIGGER tr_cleanup_course_junctions
AFTER DELETE ON courses
FOR EACH ROW EXECUTE FUNCTION clean_orphaned_junctions('course');
