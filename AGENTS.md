# Architecture
- Apply the visitor homepage background to its enclosing app shell, selected by the mounted homepage, so the navbar surroundings and page share one continuous surface without affecting other routes.
- Lovable Cloud is authoritative; Zustand is a session-scoped cache only, because local queue state cannot enforce ownership or synchronize devices.
- Allocate tickets and perform queue controls with transactional database functions, because online and walk-in tickets need atomic shared numbering.
- Store platform privileges in protected user_roles and verify the confirmed owner server-side, because user-editable metadata cannot authorize administration.
- Separate private legal information/files from public business profiles, because public discovery must not disclose applications or identity documents.
- Payment activation is server-only and unavailable until an authoritative provider verification integration is configured, because clicks and submitted references are not proof of payment.
- Subscribe to authorized realtime tables in mounted effects and refetch session-scoped data, because subscriptions must not leak or retain another account's records.

- Create business applications transactionally during auth signup and keep account classification immutable; confirmation must not lose the business payload.
- Submit business signup through a rate-limited server function that creates an unconfirmed account without emailing, uploads and links every private file before success, and compensates failures; legacy staged uploads still finish only after authentication.
- Execute owner account deletion only in an owner-validated function, cleaning storage before transactional application cleanup and auth deletion; never expose privileged cleanup RPCs.

- Use a distinct owner client, storage key and store; owner privileges additionally require a server-registered verified JWT session key (standard session ID or a claims fingerprint for broker tokens), because platform and owner logins/logout must never share authorization or session state.
- Capture owner OAuth callback tokens before the generated platform client initializes; broker popup tokens go only to the owner client to prevent cross-session hydration.
- Keep individual given and family names as distinct profile fields and derive the compatible full name; never split historical names heuristically.
- Translate controlled labels and errors through i18n, but preserve submitted names, contact details, legal identifiers and geographic reference names verbatim.
- Render French/Arabic translations of the supplied legal policy by exact source-line matches, retaining the published English as the authoritative source and preserving unmatched future edits.
- Owner login uses a username/password held only in server secrets, exchanged server-side for an owner session (no OAuth), so the password never reaches frontend code.
- Owner approval runs through the owner-actions function and confirms the business account's email, because manual approval replaces email verification and no automatic emails are sent.
- Business accounts never use customer ticket routes (search, agency, my-ticket); CustomerOnly redirects them to /dashboard, because businesses cannot take tickets.
- Owner "Remember me" keeps the server-issued owner session and username only; the password is never stored client-side.
- Build offline support with vite-plugin-pwa generateSW and one guarded registration wrapper, because development and iframe previews must never retain stale app workers; HTML uses NetworkFirst and /~oauth stays excluded.
- Each login page fixes the accepted account type (individual or business); mismatched sessions are signed out, and an accidental brand-new Google account from the business page is removed server-side by discard-signup, because Google sign-in cannot carry an account type.
- Queue sessions follow each business's own hours: sync_business_session expires active tickets and restarts numbering after any closure (checked on ticket/queue actions plus an hourly job); tickets are never deleted, so history is kept.
- Phone alerts use standard Web Push: the backend queues once-per-ticket push_events transactionally, the web-push function derives VAPID keys from the VAPID_SEED secret and delivers them; the app worker imports public/push-sw.js.
- Each queue's working day starts at queue_state.session_started_at (reset on closing); daily stats, the dashboard table and My Tickets scope to it, and ticket numbers are unique only among active tickets so numbering can restart.
- One active (waiting/called/skipped) online ticket per customer per business, enforced in create_ticket and a partial unique index.
