# Security Specification — KuKirin G2 Order System

## 1. Data Invariants
1. **No Credit Card Data**: The system strictly accepts Cash on Delivery (`paymentMethod == 'pouzecem'`). Any payload containing card numbers, CVVs, expiry dates, or unexpected shadow fields is rejected both in Cloud Functions and in `firestore.rules`.
2. **Backend-Only Order Creation**: Direct client `create` on `/orders/{orderId}` is strictly denied (`allow create: if false`). All orders must pass through the `submitOrder` Firebase Cloud Function so server-side validation, spam protection, rate limiting, idempotency, and atomic stock deduction cannot be bypassed.
3. **PII Isolation**: Customer `fullName`, `phone`, `email`, `city`, `street`, `postalCode`, and `note` in `/orders/{orderId}` and recipient details in `/emailLogs/{logId}` can ONLY be read (`get`/`list`) by a verified administrator (`isAdmin()`).
4. **Atomic Inventory & Duplicate Protection**: Each order document ID is derived from `sha256(idempotencyKey)`. Inside a single Firestore transaction, the backend checks whether `/orders/{orderDocId}` already exists (returning the existing order without re-deducting stock or resending emails), reads `/catalog/kukirin_g2` (default initial inventory: `4` units), verifies `stock >= quantity`, decrements `stock`, assigns a unique sequential order number from `/counters/orders`, and saves the order.
5. **Server-Computed Pricing**: `unitPriceKm`, `shippingKm`, `totalKm`, `status`, `paymentStatus`, `paymentMethod`, and `stockDeducted` are strictly derived on the server from `/catalog/kukirin_g2`. Client-supplied prices or statuses are rejected.
6. **Secret Management**: The Resend API key is stored exclusively in Firebase Secrets (`defineSecret('RESEND_API_KEY')`). It is never bundled into React client code or committed to source control.
7. **Admin Spoof Resistance**: `isAdmin()` requires `request.auth != null` AND either `(request.auth.token.email_verified == true && (request.auth.token.email == 'milinkovicmilorad60@gmail.com' || request.auth.token.email == 'paspaljnada75@gmail.com'))` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
8. **Internal Collections Locked**: `/counters/{counterId}` and `/rateLimits/{bucketId}` deny all client reads and writes. `/emailLogs/{logId}` allows read-only access for verified admins and denies all client writes.
9. **Temporal Integrity**: `createdAt` and `updatedAt` are always server timestamps (`request.time` in rules, `FieldValue.serverTimestamp()` in Cloud Functions). Customer fields and `orderNumber` are immutable on admin updates.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail)
1. **Direct Client Order Create**: Guest or signed-in user writes straight to `/orders/ord1` -> `PERMISSION_DENIED`.
2. **Public PII Scrape (List)**: Unauthenticated or non-admin signed-in user calls `list` on `/orders` -> `PERMISSION_DENIED`.
3. **Public PII Read (Get)**: Non-admin signed-in user calls `get` on `/orders/ord1` -> `PERMISSION_DENIED`.
4. **Spoofed Admin Email (Unverified)**: Signed-in user with `email: "milinkovicmilorad60@gmail.com"` and `email_verified: false` reads `/orders` -> `PERMISSION_DENIED`.
5. **Catalog Tamper**: Non-admin updates `/catalog/kukirin_g2` setting `priceKm: 10, stock: 999` -> `PERMISSION_DENIED`.
6. **Self-Privilege Escalation**: Non-admin writes `/admins/{uid}` -> `PERMISSION_DENIED`.
7. **Counter Tamper**: Client reads or resets `/counters/orders` -> `PERMISSION_DENIED`.
8. **Rate Limit Bypass**: Client deletes `/rateLimits/{ipHash}` -> `PERMISSION_DENIED`.
9. **Email Log Leak / Forge**: Non-admin reads or writes `/emailLogs/{logId}` -> `PERMISSION_DENIED`.
10. **Card Field Injection (Cloud Function)**: Caller sends `{ cardNumber: "4242...", cvv: "123", ... }` -> `invalid-argument`.
11. **Price / Stock Tampering (Cloud Function)**: Caller sends `{ unitPriceKm: 1, totalKm: 1, quantity: 99 }` -> `invalid-argument` / `failed-precondition`.
12. **Duplicate / Oversell Race (Cloud Function)**: Same `idempotencyKey` submitted twice returns the original order without deducting stock twice; concurrent orders exceeding `stock` (4 units) reject cleanly with `failed-precondition`.
