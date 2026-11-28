# DALTI adaptation roadmap
- [x] Remove generated agency catalog, seeded/mock queues, six confirmed test accounts and 17 test tickets; retain 69 wilayas / 1559 commune references.
- [x] Implement persistent profiles, confirmed sole-owner role, private applications/documents and ownership-scoped permissions.
- [x] Adapt discovery, public service/media profiles, manual walk-in creation and existing dashboards without rebuilding the visual identity.
- [x] Implement atomic shared numbering, authorized queue actions, persisted notifications and daily 19:00 Algeria archival.
- [x] Implement owner account/application review, configurable free access/plans and timestamp-enforced subscription restrictions.
- [ ] Authenticate and verify full owner/business/customer workflows: remaining approval/queue/payment flows outside this request are not yet exercised; owner session and registration/deletion flows now verified.
- [ ] Complete live CIB/BaridiMob checkout and verified subscription activation: blocked on merchant contracts, provider API/verification documentation, credentials and test access. Current endpoint records unavailable attempts and never claims payment success.
- [ ] Publish approved Terms/Privacy and user-approved marketing translations: blocked on real operator/legal details and approved copy; empty legal pages are not linked publicly.
- [ ] Connect custom domain and verify production callbacks/HTTPS: blocked because no domain has been purchased.
- [ ] Finish production MCP verification: deployment is withheld until publication; updated source uses approved live business data.
- [ ] Complete authenticated security and production deployment audit: blocked on real owner session and publication; public API/browser checks, seven rule tests and 153-revision secret-pattern scan passed. Production dependencies were upgraded and public navigation reverified.

## Requested account adjustments
- [x] Separate owner login from customer/business login.
- [x] Owner-confirmed permanent deletion with associated data cleanup.
- [x] Dedicated business signup with backend account classification, pending application, services and uploads.
- [x] Verify both signup paths and authorization rules; real temporary registrations classified correctly, business application reads back, owner confirmation/cancel and non-owner denial verified, temporary accounts removed.

## Registration, owner review and navigation adjustments
- [ ] Remove the stray individual-account navigation element and exclude the platform owner from individual user management.
- [ ] Show complete business registration details and subscription dates in owner review; remove Subscriptions and Legal Content tabs.
- [ ] Update business fields, legal statuses, mandatory proof upload and registration-time media uploads.
- [ ] Add required terms acceptance to both signup forms and publish the supplied Terms/Privacy content.
- [ ] Simplify the post-registration business confirmation to its approval/decision message.
- [ ] Refine top navigation with accessible, reduced-motion-aware interaction and visual hierarchy.
- [ ] Verify registration data, roles, owner review, legal pages, navigation and existing tests.
