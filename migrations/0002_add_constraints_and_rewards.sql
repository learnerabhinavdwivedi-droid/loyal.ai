-- Loyal.ai D1 Migration 0002: Add Constraints & Rewards
-- Run with: wrangler d1 migrations apply loyal-ai-db

-- Add unique constraint to prevent duplicate streaks for same customer+firm+scheme
CREATE UNIQUE INDEX IF NOT EXISTS unique_customer_firm_scheme 
ON User_Streaks(customer_id, firm_id, scheme_id);

-- Add rewards table for tracking redeemable streak completions
CREATE TABLE IF NOT EXISTS Rewards (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  scheme_id TEXT NOT NULL REFERENCES Schemes(id),
  firm_id TEXT NOT NULL REFERENCES Firms(id),
  streak_count INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | redeemed | expired
  issued_at TEXT NOT NULL DEFAULT (datetime('now')),
  redeemed_at TEXT,
  expires_at TEXT DEFAULT (datetime('now', '+30 days')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Add redemption codes for one-time use
CREATE TABLE IF NOT EXISTS Redemption_Codes (
  id TEXT PRIMARY KEY,
  reward_id TEXT NOT NULL REFERENCES Rewards(id) ON DELETE CASCADE,
  code TEXT NOT NULL UNIQUE,
  used INTEGER NOT NULL DEFAULT 0,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Track failed verification attempts for fraud detection
CREATE TABLE IF NOT EXISTS Failed_Verifications (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  firm_id TEXT NOT NULL,
  reason TEXT NOT NULL, -- 'rate_limit', 'geofence', 'device_hash', 'min_spend', etc
  ip_address TEXT,
  device_hash TEXT,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(ip_address, timestamp)
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_rewards_customer ON Rewards(customer_id);
CREATE INDEX IF NOT EXISTS idx_rewards_scheme ON Rewards(scheme_id);
CREATE INDEX IF NOT EXISTS idx_rewards_status ON Rewards(status);
CREATE INDEX IF NOT EXISTS idx_failed_verifications_ip ON Failed_Verifications(ip_address);
CREATE INDEX IF NOT EXISTS idx_failed_verifications_device ON Failed_Verifications(device_hash);
