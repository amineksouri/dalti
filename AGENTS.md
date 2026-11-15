# Architecture
- Lovable Cloud is authoritative; Zustand is a session-scoped cache only, because local queue state cannot enforce ownership or synchronize devices.
- Allocate tickets and perform queue controls with transactional database functions, because online and walk-in tickets need atomic shared numbering.
- Store platform privileges in protected user_roles and verify the confirmed owner server-side, because user-editable metadata cannot authorize administration.
- Separate private legal information/files from public business profiles, because public discovery must not disclose applications or identity documents.
- Payment activation is server-only and unavailable until an authoritative provider verification integration is configured, because clicks and submitted references are not proof of payment.
- Subscribe to authorized realtime tables in mounted effects and refetch session-scoped data, because subscriptions must not leak or retain another account's records.

- Create business applications transactionally during auth signup and keep account classification immutable; confirmation must not lose the business payload.
- Stage pre-confirmation uploads in account-keyed IndexedDB and finish private storage uploads after authentication; never enable anonymous storage writes.
- Execute owner account deletion only in an owner-validated function, cleaning storage before transactional application cleanup and auth deletion; never expose privileged cleanup RPCs.
