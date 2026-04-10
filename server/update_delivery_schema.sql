
-- Remove Customize Category
DELETE FROM tbl_category WHERE category_name = 'Customize';

-- Add estimated_date to tbl_delivery
ALTER TABLE tbl_delivery ADD COLUMN IF NOT EXISTS estimated_date DATE;

-- Ensure partner_id exists (just in case schema.sql was old)
ALTER TABLE tbl_delivery ADD COLUMN IF NOT EXISTS partner_id INT;
ALTER TABLE tbl_delivery ADD FOREIGN KEY IF NOT EXISTS (partner_id) REFERENCES tbl_user(user_id);
