-- Migration: Add display_name to user_states
-- Run this on your PostgreSQL database

ALTER TABLE user_states
ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT NULL;

-- Also add display_name to cats table for easier lookup
ALTER TABLE cats
ADD COLUMN IF NOT EXISTS display_name TEXT DEFAULT NULL;
