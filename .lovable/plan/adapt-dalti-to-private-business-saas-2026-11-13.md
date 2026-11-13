# Adapt DALTI to private-business SaaS

## Preserve and reuse
Keep the existing DALTI visual identity, customer ticket view, multilingual support and queue controls. Adapt existing pages and routes instead of rebuilding. Retain the uploaded wilaya/commune reference dataset; remove generated institutions, invented business locations, demo access and seeded/mock tickets.

## Confirmed decisions
- Store individual profiles with full name, birth date, email and phone.
- Reserve owner administration exclusively for **avrid.agency@gmail.com**.
- Remove all six existing test accounts and 17 test tickets. This is destructive; the user has confirmed removal. Provision the real owner through verified authentication, not a shared password.
- No custom domain has been purchased. Continue on the existing published domain until one is supplied.

## 1. Secure persistent foundation
Replace publicly writable ticket permissions and simulated dashboard access with authenticated, server-enforced ownership checks. Reuse the existing tickets table, extending it only where required. Add profiles, protected roles, business applications/profile data, services, opening hours, queue state, notifications, subscription plans, subscriptions, payment records and owner configuration.

Separate business public information from private legal documents/contact details. Only approved active businesses appear in discovery. Pending, rejected, suspended and deactivated businesses cannot operate protected dashboards or accept tickets. Bootstrap the sole owner from a trusted backend process tied to a verified account; never derive administrator privileges from submitted metadata.

Remove test auth accounts through the supported authenticated administrative mechanism, not direct edits to managed auth tables. Revoke old sessions and ensure the removed accounts cannot continue accessing data.

## 2. Registration and approval
Present Business and Individual registration choices within the existing home experience. Reuse current authentication/forms, add Google to individual registration, preserve email confirmation, and correct the existing signup fallback that attempts login before confirmation.

Business applications collect the requested business, contact, location, service and legal information, logo/photos and supporting documents. Show submission, pending, rejection and approval states. Use private storage and authorized document downloads. Approved owners manage only their own profile, services, availability and hours.

Research legal-status/activity-specific document guidance using official Algerian sources. Distinguish DALTI verification evidence from government incorporation requirements; do not require a universal checklist or collect unnecessary identity documents. Review artisan and regulated medical activity requirements before finalizing those paths.

## 3. Owner-only administration
Provide a dedicated unlinked admin URL, protected by server-side owner authorization and database policies, with no public navigation link. Include account search/details, applications/documents, approve/reject, business suspension/reactivation, genuine platform totals, subscriptions, payment history and plan/free-access settings. Record sensitive administrative actions in an audit trail.

## 4. Shared business queues and discovery
Reuse the existing search/list/profile pages with category and uploaded Wilaya/Commune filtering. Show real approved businesses only and an honest empty state initially.

Allocate both online and walk-in ticket numbers atomically on the backend in the same sequence. Online tickets bind to the authenticated customer; manual tickets have no account association. Persist Next, Skip, Recall, Pause and Served, the last processed number, order, operating hours and queue state. Preserve daily queue behavior while applying configured business hours in Africa/Algiers rather than the device timezone. Do not force all private medical businesses to be 24/7.

Expose only aggregate queue information publicly. Customers read their own tickets; approved owners manage their own business tickets. Persist in-app notifications for approaching turns and called tickets; manual tickets never create account notifications. Reconnect/refetch and realtime updates must stay authorization-scoped. Preserve compatibility with appointment-based businesses without inventing a separate booking workflow or removing existing booking functionality.

Update existing MCP tools to use approved business data and authorized live queue summaries, never static generated businesses or customer identities.

## 5. Subscriptions and Algerian payments
Create owner-configurable free access and plans with no invented prices or durations. Enforce free/paid/expired/suspended access rules on the backend, including scheduled expiration checks.

Record payment attempts, references, verified transactions, provider responses and subscription dates. Add server-only payment adapters and idempotent verification handling. A subscription can activate from a payment only after actual provider verification of amount, currency, reference and status. Return an unavailable/not-configured state until the provider connection is usable; never simulate success.

**External payment dependencies:** CIB requires merchant onboarding, acquiring-bank arrangements, GIE authorization/SATIM certification and provider credentials/test access. Official BaridPay information describes merchant QR payments through BaridiMob, not a documented web API; require the merchant contract and an authoritative transaction-verification integration before claiming automatic BaridiMob activation works. Do not substitute another payment method silently.

## 6. Content, SEO and production preparation
Preserve design and remove obsolete public-institution claims, fake metrics and demo credentials. Add favicon, breadcrumbs, clear empty states and custom 404. Use user-approved copy and translations; do not generate marketing or legal copy against the brief's prohibition. Terms/Privacy publication needs approved legal text and real operator/contact/retention details, not invented policies.

Add per-page titles/descriptions/canonical URLs, appropriate structured data with real business values only, sitemap, robots and llms.txt. Noindex private pages and exclude private information from sitemaps. Reuse genuine supplied brand imagery for social previews without fabricating visuals. Keep production source maps off, inspect headers/CORS and remove unnecessary sensitive output.

Prepare callback/redirect URLs for the existing domain. Custom-domain DNS/HTTPS and production callbacks can only be completed after a domain is purchased and connected.

## Technical approach
- React/Vite, existing components and Zustand as a frontend cache, with Lovable Cloud as the authoritative persistent source.
- Database migrations with explicit grants, RLS, ownership checks, input-validation triggers and protected roles. Transactional queue RPCs prevent numbering collisions and cross-business updates.
- Edge functions for sensitive administration and payment verification; private credentials never enter client code.
- Supported realtime authorization flow; reload/refetch on session changes to avoid stale cross-account data.
- Automated rule tests plus authenticated browser/API integration tests. Temporary test records are cleaned up, not left as product data.

## Verification and completion criteria
Test customer, approved owner, pending/rejected owner and sole administrator independently. Test direct URL/API attacks, cross-business reads/writes, profile privacy, privilege escalation, private documents, application approval/rejection, email confirmation and Google callbacks.

Exercise online plus manual tickets concurrently, sequential numbering after the final Served action, all queue controls, customer status/position/wait notifications and manual-ticket notification exclusion across separate sessions.

Verify subscription restrictions, callback replay/amount tampering and expiration. Live payment tests remain blocked until merchant access exists. Check desktop/tablet/mobile, French/English/Arabic RTL, production console errors, dependency vulnerabilities, source/history secret exposure without displaying secrets, links and private SEO exclusions.

Report what was implemented and tested separately from unavailable live payments, legal copy approval, domain configuration or unavailable provider tests.

## Research references
- [CNRC person-physical registration guidance](https://sidjilcom-entreprise.cnrc.dz/creation-d-entreprise-personne-physique)
- [CNRC documents and regulated activities](https://sidjilcom.cnrc.dz/web/sidjilcom/-/dossier-a-fournir/1.8)
- [SATIM merchant integration and certification](https://www.satim.dz/index.php/fr/e-paiement/integration-webmarchand)
- [CIB merchant onboarding](https://www.cibweb.dz/fr/)
- [Algérie Poste BaridPay merchant requirements](https://www.poste.dz/services/corporate/Baridi_pay_cor)
