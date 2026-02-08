ALTER TABLE tasks ADD COLUMN recurrence_rule TEXT DEFAULT NULL;

-- DOWN
ALTER TABLE tasks DROP COLUMN recurrence_rule;
