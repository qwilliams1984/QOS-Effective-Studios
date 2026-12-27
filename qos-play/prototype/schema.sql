-- QOS Play data model (Postgres/Supabase-shaped). No secrets stored in app tables;
-- provider credentials belong in a server-side secret manager / encrypted vault.
create table creators(id uuid primary key, display_name text, studio_name text, payout_account_ref text, kyc_status text, created_at timestamptz default now());
create table hosting_connections(id uuid primary key, creator_id uuid references creators, provider text, -- mux|bunny|cloudflare_stream|r2
  external_account_ref text, connection_method text, -- oauth|scoped_api_key|signed_upload
  scopes text[], status text, created_at timestamptz default now());
create table productions(id uuid primary key, creator_id uuid references creators, title text, category text, series_id uuid,
  episode_no int, runtime_sec int, rating text, tier text check(tier in('standard','premium')), price_cents int,
  preview_asset_ref text, protected_asset_ref text, hosting_connection_id uuid references hosting_connections,
  rights_attested_at timestamptz, mature_flags text[], status text);
create table revenue_agreements(id uuid primary key, creator_id uuid references creators, production_id uuid references productions,
  platform_commission_pct numeric, creator_share_pct numeric, effective_from timestamptz, effective_to timestamptz);
create table customers(id uuid primary key, email text unique, age_verified_at timestamptz, created_at timestamptz default now());
create table orders(id uuid primary key, customer_id uuid references customers, kind text check(kind in('item','pass','premium')),
  production_id uuid references productions, amount_cents int, currency text default 'USD', status text, -- pending|paid|refunded|chargeback
  provider text, provider_order_ref text unique, created_at timestamptz default now(), paid_at timestamptz);
create table payment_events(id text primary key, order_id uuid references orders, type text, amount_cents int,
  signature_verified boolean, received_at timestamptz default now()); -- idempotency key = provider event id
create table entitlements(id uuid primary key, customer_id uuid references customers, order_id uuid references orders,
  kind text, production_id uuid references productions, starts_at timestamptz, expires_at timestamptz, revoked_at timestamptz);
create table ledger_entries(id uuid primary key, order_id uuid references orders, creator_id uuid references creators,
  gross_cents int, provider_fee_cents int, platform_commission_cents int, creator_net_cents int, state text, -- pending|available|paid|reversed
  created_at timestamptz default now());
create table payouts(id uuid primary key, creator_id uuid references creators, amount_cents int, provider text, provider_ref text, status text, created_at timestamptz default now());
create table analytics_events(id bigint generated always as identity primary key, customer_id uuid, production_id uuid,
  type text, -- visit|preview|purchase|play
  created_at timestamptz default now());
-- RLS principle: customers read only own orders/entitlements; creators read only own productions/ledger;
-- entitlement creation/revocation is service-role only, driven by signature-verified webhooks.
-- Battle rap / multi-party premium: configurable split AFTER processing fees
-- (demo default 50/50 creator/QOS). Shares must sum to 100 per agreement.
create table revenue_split_shares(id uuid primary key, agreement_id uuid references revenue_agreements,
  party text, -- creator|qos|league|battlers|other
  party_creator_id uuid references creators, share_pct numeric check(share_pct>=0),
  unique(agreement_id, party));
-- Third-party creators own and pay for their external hosting; QOS stores only
-- the asset reference + scoped connection, never the media or hosting bill.
alter table hosting_connections add column hosting_cost_owner text default 'creator'
  check(hosting_cost_owner in('creator','qos'));
alter table productions add column placeholder boolean default false;
