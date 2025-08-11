# SecretShare — Full MVP Scaffold

This repo provides a one-page React + serverless scaffold for SecretShare, implementing:
- Member-level login gate (password + attempt counting + 24-hour lockout)
- Per-secret passwords + per-secret lockout and UI lock animation
- One-time and expiry-limited share links
- Secure server-side encryption pattern using libsodium (demo + notes for KMS)
- Audit events and basic activity feed

Important: This scaffold contains working pseudocode for serverless endpoints and uses Redis for lock counters and Supabase (Postgres) for storage. Replace placeholder credentials and integrate a managed KMS (AWS KMS / GCP KMS) for production.

See `.env.example` for environment variables.
