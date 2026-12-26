# Soko Huru AI Headquarters access (staging)

## Permission model
AI HQ receives authenticated, server-mediated business read access and scoped write access.

### Read
- Product catalogue: name, category, price, stock, sold, seller ID.
- Public seller profile: name, category, location, status.
- Order operations summary: order ID, date, status, payment status, totals and item count.
- Deliberately excluded: customer name, phone, address, email, seller/rider PINs, private notes, commissions and profit fields.

### Write
AI HQ may create only:
- `ai_hq/tasks`
- `ai_hq/reports`
- `ai_hq/content_drafts`
- `ai_hq/approval_requests`
- `ai_hq/audit` (server-generated only)

AI HQ cannot directly alter live products/prices/stock, seller or rider accounts, orders, payment state, commissions, profits, payouts, refunds, user roles, security rules or public announcements. It can submit a founder approval request for such actions. A separate owner-authorised workflow must validate and execute approved actions.

## Identity
The owner bootstrap callable grants `admin:true` and `aiHq:true` only to the UID configured as `OWNER_UID` at deployment. No client-side role claim is trusted. After claims change, sign out and back in to refresh the ID token.

## Deploy (owner/operator)
1. Install Firebase CLI and authenticate with the Firebase account that owns project `admin-sokohuru`.
2. From this repository root run `firebase use admin-sokohuru`.
3. Configure the owner UID: `firebase functions:config:set` is not used; deploy with the Functions parameter prompt and enter the owner's Firebase Auth UID for `OWNER_UID`.
4. Run `cd functions && npm install && npm run lint`.
5. Deploy functions only after reviewing the diff: `firebase deploy --only functions`.
6. Call `bootstrapOwnerClaims` while signed in as the configured owner. Then sign out/in.
7. Do not deploy restrictive database rules until both storefront and Admin Portal migrations are complete and tested.

## Important
This is a staging backend implementation, not a live grant of Firebase permissions. Firebase deployment and claim assignment require the project owner's Firebase CLI credentials. The existing public-read seller records must be migrated before making seller data private. Rotate any seller PINs that may have been exposed.
