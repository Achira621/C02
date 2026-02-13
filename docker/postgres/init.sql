-- Initialize database with some basic data if needed
-- This file runs when the PostgreSQL container first starts

-- You can add any initial SQL commands here
-- For example, creating extensions or initial data

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'CO2 Marketplace database initialized';
END $$;