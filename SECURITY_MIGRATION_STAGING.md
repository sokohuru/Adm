# Soko Huru security migration — staging only

Status: preparation branch. Nothing in this document has been deployed to production.

## Confirmed repository and Firebase architecture
- Storefront repository: sokohuru/sokohuru.github.io (GitHub Pages).
- Admin repository: sokohuru/Adm (GitHub Pages).
- Both applications use Firebase Realtime Database project `admin-sokohuru`.
- Existing data paths and application features must be preserved unless a documented security decision requires temporary disablement.

## Critical findings from the supplied production source and live rules
1. The supplied RTDB rules have root `.read: true`. Realtime Database rules cascade: child-level restrictions cannot undo a parent-level public read. Treat all data in this database as potentially publicly readable until the root rule is corrected.
2. Admin Portal source has no Firebase Authentication flow. It uses browser-side username/password checks and localStorage session state.
3. Admin Portal contains a production startup fallback that writes a default administrator record when `sh_admins` is empty (`admin/admin1234`). Remove this before any production release.
4. Admin Portal seeds demo sellers, riders and products when collections are empty. Remove production auto-seeding; keep fixtures only in isolated test data.
5. Storefront and Admin Portal perform direct browser Realtime Database operations. Do not apply restrictive production rules until the relevant clients have been migrated and tested.
6. Customer order creation currently includes client-controlled fields. Financial totals, product prices, seller attribution, commissions and payment state must be calculated/verified server-side.

## Non-negotiable target controls
- Firebase Authentication for administrator identity.
- Privileged role assignment only through trusted server-side code/custom claims; never trust a role supplied by the browser.
- Public reads limited to intentionally public catalogue content.
- Private order, customer, staff, finance and administrative data denied to unauthenticated users.
- Order intake validated server-side; ignore/recalculate client-supplied prices and financial fields.
- Payment status must be based on verified provider callbacks/records, not customer-entered text or screenshots.
- Admin SDK credentials must never be shipped to browser code.
- Server endpoints/Cloud Functions must independently enforce identity, role, schema, rate limits and audit logging.
- AI HQ starts read-only; any write action uses a server-side allowlist, approval record and immutable audit trail.

## Safe migration sequence
1. Export and securely retain a full RTDB JSON backup and exact current rules. Restrict access to the backup.
2. Create Firebase Authentication administrator identity and verify sign-in in a staging environment.
3. Implement an administrator-only authenticated Admin Portal path. Keep seller/rider migration separately scoped; do not grant them administrator claims.
4. Move privileged database operations behind trusted server endpoints/Cloud Functions.
5. Migrate storefront public catalogue reads and order submission to the new public-safe interfaces.
6. Test all current screens and workflows against a staging database/emulator, including empty database startup, order creation, order status changes, uploads, seller/rider workflows and logout/session expiry.
7. Deploy restrictive RTDB rules only after all dependent clients and functions are ready.
8. Verify unauthenticated reads/writes are denied for private paths and allowed only for explicitly public paths.
9. Monitor errors and keep a rollback procedure. Do not restore the unsafe root public read as a convenience workaround.

## Release gate
No production deployment is authorised by this staging document. Do not merge this branch or publish rules until Firebase project access, backups, identity setup, staging tests and rollback are confirmed.


## Seller profile privacy split (staged; not deployed)

- The storefront staging client now reads seller cards only from `sh_sellers_public`.
- The Admin Portal continues to read the existing `sh_sellers` operational records.
- Admin seller saves now dual-write a deliberately limited public profile (name, category, location, picture, online status, WhatsApp business contact, status) to `sh_sellers_public`.
- The Functions source now includes owner/AI-HQ-claim-gated `migrateSellerPublicProfiles`, which copies only those approved fields from existing `sh_sellers` records. It retains all source records; it does not delete or overwrite the legacy source.
- Firebase RTDB rules must be updated before release: public read on `sh_sellers_public`; authenticated administrator-only read/write on `sh_sellers`; no public read on legacy `sh_sellers`. Also protect `sh_riders` as administrator-only. Keep root read/write false.
- Do not release the storefront change until the migration callable has populated and the owner has verified `sh_sellers_public` in the database. Otherwise seller cards will be empty.
- Existing legacy seller `notes` are intentionally not copied to the public tagline because notes may contain internal information. Add a dedicated public tagline field before publishing taglines.
- Existing source records remain intact for rollback. PIN rotation and a separate rider-private-data migration are still outstanding.
