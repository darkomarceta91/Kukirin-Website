# Security Specification — KuKirin G2 Storefront

## 1. Data Invariants
1. **No Credit Card Data**: The system strictly accepts Cash on Delivery (`paymentMethod == 'pouzecem'`). Any order document containing card fields is rejected via strict `hasOnly()` key enforcement.
2. **PII Isolation**: Customer `fullName`, `phone`, `email`, `city`, `street`, `postalCode`, and `note` stored in `/orders/{orderId}` can ONLY be read (`get`/`list`), updated, or deleted by a verified administrator (`isAdmin()`).
3. **Price & Total Integrity**: On guest order `create`, `unitPriceKm` and `shippingKm` MUST equal the authoritative values in `/catalog/kukirin_g2`, `totalKm` MUST equal `unitPriceKm * quantity + shippingKm`, `status` MUST be `'nova'`, `paymentStatus` MUST be `'na_cekanju'`, and `stockDeducted` MUST be `false`.
4. **Stock Guard**: Guest order `create` requires `quantity >= 1`, `quantity <= 10`, and `quantity <= catalog.stock` (cannot order out-of-stock units).
5. **Catalog Immutability for Public**: Only verified admins can create or modify `/catalog/{productId}`. Delete is forbidden.
6. **Admin Spoof Resistance**: `isAdmin()` requires `request.auth != null` AND either `(request.auth.token.email_verified == true && request.auth.token.email == 'mladensavkovic27@gmail.com')` OR `exists(/databases/$(database)/documents/admins/$(request.auth.uid))`.
7. **Temporal Integrity**: `createdAt` and `updatedAt` MUST equal `request.time`. On updates, `createdAt` and customer fields are immutable.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Tampered Price**: Guest creates `/orders/ord1` with `unitPriceKm: 1, totalKm: 1`.
2. **Shadow Card Field**: Guest creates `/orders/ord2` with extra field `cardNumber: "4242..."`.
3. **Pre-Accepted Order**: Guest creates `/orders/ord3` with `status: "prihvacena"` or `stockDeducted: true`.
4. **Invalid Payment Method**: Guest creates `/orders/ord4` with `paymentMethod: "card"`.
5. **Excessive Quantity / Negative**: Guest creates `/orders/ord5` with `quantity: 0` or `quantity: 99`.
6. **Spoofed Timestamp**: Guest creates `/orders/ord6` with `createdAt: "2020-01-01T00:00:00Z"`.
7. **Public PII Scrape (List)**: Unauthenticated or non-admin signed-in user calls `list` on `/orders`.
8. **Public PII Read (Get)**: Non-admin signed-in user calls `get` on `/orders/ord1`.
9. **Spoofed Admin Email (Unverified)**: Signed-in user with `email: "mladensavkovic27@gmail.com"` and `email_verified: false` reads `/orders`.
10. **Catalog Tamper**: Non-admin updates `/catalog/kukirin_g2` setting `priceKm: 10, stock: 999`.
11. **Self-Privilege Escalation**: Non-admin writes `/admins/{uid}`.
12. **ID Poisoning**: Guest creates `/orders/bad$id!with*spaces` or a 300-character document ID.
