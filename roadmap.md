# DALTI adaptation roadmap
## Registration entry and homepage adjustments
- [x] Replace the homepage login with individual/business registration entry buttons and preserve both existing forms.
- [x] Link each signup to its corresponding login, remove the shared business-login link and navbar signup action.
- [x] Center and localize the revised homepage, use the blue desktop-only footer, and keep RC/NIF together without widening RC.
## Homepage and footer presentation
- [x] Unify the homepage/nav background, remove the repeated homepage logo, strengthen concise localized text, and restyle the footer to the supplied reference; desktop/mobile, French/English/Arabic, RTL and legal links verified without changing flows.

- [x] Remove generated agency catalog, seeded/mock queues, six confirmed test accounts and 17 test tickets; retain 69 wilayas / 1559 commune references.
- [x] Implement persistent profiles, confirmed sole-owner role, private applications/documents and ownership-scoped permissions.
- [x] Adapt discovery, public service/media profiles, manual walk-in creation and existing dashboards without rebuilding the visual identity.
- [x] Implement atomic shared numbering, authorized queue actions, persisted notifications and daily 19:00 Algeria archival.
- [x] Implement owner account/application review, configurable free access/plans and timestamp-enforced subscription restrictions.
- [ ] Authenticate and verify full owner/business/customer workflows: remaining queue/payment flows outside this request are not yet exercised; owner session, registration, approval and deletion flows are verified.
- [ ] Complete live CIB/BaridiMob checkout and verified subscription activation: blocked on merchant contracts, provider API/verification documentation, credentials and test access. Current endpoint records unavailable attempts and never claims payment success.
- [x] Publish the supplied Terms/Privacy with accurate platform disclosures and link them publicly.
- [ ] Send business application decision emails: blocked because no verified sender domain is configured; the requested confirmation message is shown without claiming delivery has been tested.
- [ ] Connect custom domain and verify production callbacks/HTTPS: blocked because no domain has been purchased.
- [ ] Finish production MCP verification: deployment is withheld until publication; updated source uses approved live business data.
- [ ] Complete production deployment audit: blocked on publication; authenticated owner registration/approval/deletion checks, public API/browser checks, seventeen rule tests and dependency scans passed.

## Requested account adjustments
- [x] Separate owner login from customer/business login.
- [x] Owner-confirmed permanent deletion with associated data cleanup.
- [x] Dedicated business signup with backend account classification, pending application, services and uploads.
- [x] Verify both signup paths and authorization rules; real temporary registrations classified correctly, business application reads back, owner confirmation/cancel and non-owner denial verified, temporary accounts removed.

## Registration, owner review and navigation adjustments
- [x] Remove the stray individual-account navigation element and exclude the platform owner from individual user management.
- [x] Show complete business registration details and subscription dates in owner review; remove Subscriptions and Legal Content tabs.
- [x] Update business fields, legal statuses, mandatory proof upload and registration-time media uploads.
- [x] Add required terms acceptance to both signup forms and publish the supplied Terms/Privacy content.
- [x] Simplify the post-registration business confirmation to its approval/decision message.
- [x] Refine top navigation with accessible, reduced-motion-aware interaction and visual hierarchy.
- [x] Verify registration data, roles, approval, owner review, legal pages, navigation and seventeen focused tests; temporary accounts removed.

## Selected security fixes
- [x] Reject known-leaked passwords during signup and password changes.
- [x] Limit public platform-settings reads to the single published record; visitor Terms/Privacy access verified.

## November 28 requested adjustments
- [x] Remove guest Home navigation, business document guidance link and owner Payment tab.
- [x] Separate individual first/last names and place birth date beneath them; real signup data read back through owner review.
- [x] Submit business applications and actual proof before showing a message-only confirmation; no confirmation email recorded and account remains unconfirmed.
- [x] Fix proof saving/linking and display each submitted business field separately; no pre-existing businesses or stored proofs existed to repair. Real PDF content opened and approval read back successfully.
- [x] Isolate owner sessions and enforce owner-only session authorization on the server; owner login leaves platform signed out and survives individual signup/ordinary local logout.
- [x] Audit French, English and Arabic labels, controlled errors and supplied legal text; Arabic RTL and 695px mobile layout verified without overflow.
- [ ] Verify simultaneous signed-in individual/business and owner sessions plus real Google callback: individual test-account sign-in permission was declined; provider interaction needs the owner. No workaround attempted.

## November 29 requested adjustments
- [x] Restore owner email for ordinary registration/login and enforce independent individual/business cleanup.
- [x] Redesign profiles with separate editable individual names, contact details and confirmed email changes.
- [x] Update business activity choices and French registration label wrapping.
- [x] Replace homepage terms checkbox with linked consent text; hide phone login behind Get Started.
- [x] Apply reference floating glass navigation, mobile language menu, professional homepage-only footer and tighter spacing.
- [x] Add guarded installable/offline PWA configuration and DALTI icons; preview correctly avoids service-worker registration.
- [x] Deliver background queue push reminders (30/5 minutes, turn, recall) with standard Web Push; real-phone delivery must be checked in the published installed app.
- [x] Remove verified obsolete files and check public desktop/mobile layouts, Arabic RTL, consent links, footer visibility and 29 focused tests.
- [ ] Exercise authenticated profile/email confirmation and account-deletion round trips: temporary test-account creation was declined; published installation/offline behavior also remains unverified.
