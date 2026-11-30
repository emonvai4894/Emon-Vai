# Security Specification — GAMER BIO

## Data Invariants
1. **PII Isolation**: User emails reside exclusively in `/users/{userId}` and `/admins/{userId}`, readable only by the owner or verified admin. `/gamer_profiles`, `/usernames`, `/social_links`, and `/achievements` contain zero PII.
2. **Username Uniqueness**: `/usernames/{username}` enforces unique lowercase slugs (`^[a-z0-9_\\-]+$`). Only the owner may claim an unclaimed slug or release their own.
3. **Admin-Controlled Verification & Suspension**: `isVerified` and `isSuspended` on `/gamer_profiles/{profileId}` and `isSuspended` on `/users/{userId}` can ONLY be set to `true` or mutated by an admin (`isAdmin()`). Owners creating a profile MUST pass `isVerified == false && isSuspended == false`.
4. **Strict Ownership & Immutability**: `ownerId`, `profileId`, and `createdAt` are immutable after creation. All writes require verified auth (`request.auth.token.email_verified == true`) unless strictly admin-approved or owner-verified.
5. **URL & Media Safety**: Social links MUST match `^https?://.+`. Image URLs (`avatarUrl`, `coverUrl`) must be empty, relative `/src/assets/...`, `https://...`, or `data:image/(jpeg|png|webp);base64,...` within size caps (never `svg+xml` or `javascript:`).
6. **Temporal Integrity**: `createdAt` on create and `updatedAt` on update must equal `request.time`.
7. **Secure List Queries**: Public `list` queries on `gamer_profiles`, `social_links`, and `achievements` require `resource.data.isPublic == true` (and `resource.data.isSuspended == false` on profiles), or owner/admin ownership.

## Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Verify on Create**: Non-admin creates `/gamer_profiles/{uid}` with `isVerified: true`.
2. **Shadow Update Escalation**: Owner updates `/gamer_profiles/{uid}` adding `isVerified: true` or `isSuspended: false` or an unknown ghost field `adminNote`.
3. **PII Scrape**: Signed-in non-owner reads or lists `/users/{otherUid}`.
4. **Unverified Email Write**: User with `email_verified: false` tries to create a `gamer_profile`.
5. **Owner Spoofing**: User A creates `/gamer_profiles/{userA}` with `ownerId: userB`.
6. **Username Hijack**: User A overwrites `/usernames/ik-emon` owned by User B.
7. **XSS Social Link**: Owner creates `/social_links/{id}` with `url: "javascript:alert(1)"`.
8. **Fake Approval**: Owner updates `/verification_requests/{uid}` setting `status: "approved"`.
9. **Terminal State Bypass**: Owner updates `/verification_requests/{uid}` after `status == "approved"`.
10. **Path ID Poisoning**: Attacker writes to `/gamer_profiles/../../evil` or 500-char ID.
11. **Timestamp Forgery**: Owner creates `/gamer_profiles/{uid}` with backdated `createdAt`.
12. **Blanket List Abuse**: Unauthenticated or non-admin user runs `list` on `/verification_requests` or `/users`.
