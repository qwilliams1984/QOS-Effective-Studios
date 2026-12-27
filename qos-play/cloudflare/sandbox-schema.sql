-- Sandbox schema only; no live payment data.
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS sandbox_orders (id TEXT PRIMARY KEY, customer_id TEXT NOT NULL, offer_id TEXT NOT NULL, amount_cents INTEGER NOT NULL CHECK(amount_cents>0), currency TEXT NOT NULL CHECK(currency='USD'), provider_order_id TEXT UNIQUE, capture_id TEXT UNIQUE, status TEXT NOT NULL CHECK(status IN ('pending','paid','refunded','chargeback','failed')), created_at INTEGER NOT NULL, paid_at INTEGER);
CREATE TABLE IF NOT EXISTS sandbox_payment_events (event_id TEXT PRIMARY KEY, order_id TEXT REFERENCES sandbox_orders(id), event_type TEXT NOT NULL, received_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sandbox_entitlements (order_id TEXT PRIMARY KEY REFERENCES sandbox_orders(id), customer_id TEXT NOT NULL, offer_id TEXT NOT NULL, starts_at INTEGER NOT NULL, expires_at INTEGER NOT NULL CHECK(expires_at>starts_at), revoked_at INTEGER);
CREATE INDEX IF NOT EXISTS sandbox_access_lookup ON sandbox_entitlements(customer_id,offer_id,expires_at);
