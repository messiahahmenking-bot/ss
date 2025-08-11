-- SecretShare Database Schema
-- Run this in your PostgreSQL database (Supabase recommended)

-- Users table (simplified for MVP)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Secrets table
CREATE TABLE secrets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  ciphertext TEXT NOT NULL, -- encrypted blob
  tags VARCHAR(500), -- comma-separated tags
  locked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Share links table
CREATE TABLE shares (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  token VARCHAR(24) UNIQUE NOT NULL,
  secret_id UUID NOT NULL REFERENCES secrets(id) ON DELETE CASCADE,
  owner UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  one_time BOOLEAN DEFAULT TRUE,
  passphrase VARCHAR(255), -- optional per-share password
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Activity audit log
CREATE TABLE activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_secrets_owner ON secrets(owner);
CREATE INDEX idx_shares_token ON shares(token);
CREATE INDEX idx_shares_secret_id ON shares(secret_id);
CREATE INDEX idx_activity_owner ON activity(owner);
CREATE INDEX idx_activity_at ON activity(at);

-- Enable Row Level Security (RLS) for Supabase
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE secrets ENABLE ROW LEVEL SECURITY;
ALTER TABLE shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity ENABLE ROW LEVEL SECURITY;

-- RLS Policies (basic examples - customize as needed)
CREATE POLICY "Users can view own data" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can manage own secrets" ON secrets FOR ALL USING (auth.uid() = owner);
CREATE POLICY "Users can manage own shares" ON shares FOR ALL USING (auth.uid() = owner);
CREATE POLICY "Users can view own activity" ON activity FOR SELECT USING (auth.uid() = owner);