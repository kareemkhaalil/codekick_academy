-- إضافة أعمدة الحالة وسبب الحالة لجدول الاشتراكات
ALTER TABLE enrollments 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'pending')),
ADD COLUMN IF NOT EXISTS status_reason TEXT;

-- تحديث السجلات القديمة لتكون 'active' إذا لم تكن كذلك
UPDATE enrollments SET status = 'active' WHERE status IS NULL;


