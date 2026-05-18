-- Create certificates table
CREATE TABLE IF NOT EXISTS certificates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    serial_number TEXT UNIQUE NOT NULL,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    issuer_id UUID REFERENCES profiles(id) ON DELETE SET NULL, -- NULL if auto-issued
    issued_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Indexing for performance
CREATE INDEX IF NOT EXISTS certificates_user_id_idx ON certificates(user_id);
CREATE INDEX IF NOT EXISTS certificates_course_id_idx ON certificates(course_id);
CREATE INDEX IF NOT EXISTS certificates_serial_number_idx ON certificates(serial_number);

-- Enable Row Level Security
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

-- Policies

-- 1. Anyone can view a certificate if they have the serial number (for verification)
CREATE POLICY "Anyone can verify a certificate by serial number" 
ON certificates FOR SELECT 
USING (true);

-- 2. Students can view their own certificates
CREATE POLICY "Students can view their own certificates" 
ON certificates FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- 3. Admins and Instructors can manage certificates
CREATE POLICY "Admins and instructors can manage certificates" 
ON certificates FOR ALL 
TO authenticated 
USING (
    EXISTS (
        SELECT 1 FROM profiles 
        WHERE profiles.id = auth.uid() 
        AND (profiles.role = 'admin' OR profiles.role = 'instructor')
    )
);

-- Function to generate a unique serial number if not provided
CREATE OR REPLACE FUNCTION generate_certificate_serial()
RETURNS TRIGGER AS $$
DECLARE
    new_serial TEXT;
    done BOOLEAN DEFAULT FALSE;
BEGIN
    IF NEW.serial_number IS NULL THEN
        WHILE NOT done LOOP
            new_serial := 'CERT-' || to_char(CURRENT_DATE, 'YYYYMMDD') || '-' || upper(substring(gen_random_uuid()::text, 1, 6));
            IF NOT EXISTS (SELECT 1 FROM certificates WHERE serial_number = new_serial) THEN
                NEW.serial_number := new_serial;
                done := TRUE;
            END IF;
        END LOOP;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate serial number
CREATE TRIGGER trigger_generate_certificate_serial
BEFORE INSERT ON certificates
FOR EACH ROW
EXECUTE FUNCTION generate_certificate_serial();

-- Add missing columns to certificates and platform_settings
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS custom_url TEXT;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS certificate_template_url TEXT;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS certificate_text_color TEXT DEFAULT '#194685';
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS certificate_config JSONB DEFAULT '{}'::jsonb;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS certificate_logo_url TEXT;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS certificate_watermark_url TEXT;