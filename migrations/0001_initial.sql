-- Loyal.ai D1 Migration 0001: Initial Schema
-- Run with: wrangler d1 migrations apply loyal-ai-db

CREATE TABLE IF NOT EXISTS Firms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  clerk_org_id TEXT UNIQUE NOT NULL,
  is_authorized INTEGER NOT NULL DEFAULT 0,
  geofence_radius INTEGER NOT NULL DEFAULT 100,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS Schemes (
  id TEXT PRIMARY KEY,
  firm_id TEXT NOT NULL REFERENCES Firms(id) ON DELETE CASCADE,
  version_id INTEGER NOT NULL DEFAULT 1,
  min_spend REAL NOT NULL,
  streak_goal INTEGER NOT NULL,
  reward_desc TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Immutable ledger: INSERT ONLY — no UPDATE, no DELETE
CREATE TABLE IF NOT EXISTS Immutable_Ledger (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  firm_id TEXT NOT NULL,
  amount REAL NOT NULL,
  tx_ref TEXT NOT NULL,
  device_hash TEXT NOT NULL,
  timestamp TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(tx_ref)
);

CREATE TABLE IF NOT EXISTS User_Streaks (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  firm_id TEXT NOT NULL,
  scheme_id TEXT NOT NULL REFERENCES Schemes(id),
  count INTEGER NOT NULL DEFAULT 0,
  last_updated TEXT
);

-- Performance indexes
CREATE INDEX IF NOT EXISTS idx_ledger_customer ON Immutable_Ledger(customer_id);
CREATE INDEX IF NOT EXISTS idx_ledger_firm ON Immutable_Ledger(firm_id);
CREATE INDEX IF NOT EXISTS idx_ledger_tx ON Immutable_Ledger(tx_ref);
CREATE INDEX IF NOT EXISTS idx_ledger_device_time ON Immutable_Ledger(device_hash, timestamp);
CREATE INDEX IF NOT EXISTS idx_streaks_customer_firm ON User_Streaks(customer_id, firm_id);
CREATE INDEX IF NOT EXISTS idx_firms_org ON Firms(clerk_org_id);
CREATE INDEX IF NOT EXISTS idx_schemes_firm ON Schemes(firm_id);
