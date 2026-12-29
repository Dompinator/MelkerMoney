# MelkerMoney Security Specification (Phase 0)

## 1. Data Invariants
1. **Profile Ownership & Zero PII**: Every document in `/profiles/{userId}` must have `uid == userId == request.auth.uid` on create, never store PII (`email`, `phone`, `address`), and strictly validate `username` (`2–30` chars), `bio` (`0–180` chars), and `pfpUrl` (`https://`, `/assets/`, or `/api/uploads/`).
2. **Story Author & Content Integrity**: Every document in `/stories/{storyId}` must belong to an existing profile (`/profiles/$(request.auth.uid)`), lock `authorId == request.auth.uid` immutably, require a valid `imageUrl` (`^(https://|/assets/|/api/uploads/).+`), and contain **at least 38 words** (`body.trim().split('\\s+').size() >= 38`, `120–4000` chars).
3. **Atomic Endorsements**: Every document in `/stories/{storyId}/likes/{userId}` may only be created or deleted by `userId == request.auth.uid` in an atomic batch that synchronously updates `likesCount` by exactly `+1` or `-1` on the parent `/stories/{storyId}` document.
4. **Strict Timestamps & Key Allowlisting**: `createdAt` and `updatedAt` must equal `request.time`; `create` must pass `keys().hasAll(...) && keys().hasOnly(...)`; every `update` branch must wrap `isValid[Entity](incoming())` and restrict `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Profile**: `{ uid, username, bio, pfpUrl, createdAt, updatedAt, isAdmin: true }` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on Story**: `{ ..., authorId: "other_user_uid" }` -> Rejected by `incoming().authorId == request.auth.uid`.
3. **Under-38-Word Story Bypass**: `{ ..., body: "Get rich quick with MelkerMoney today!" }` (7 words) -> Rejected by `body.size() >= 120 && body.trim().split('\\s+').size() >= 38`.
4. **Whitespace Padding Word-Count Spoof**: `{ ..., body: "word                                                                                                                     " }` -> Rejected by `.trim().split('\\s+').size() >= 38`.
5. **Base64 Blob / Missing Image Bypass**: `{ ..., imageUrl: "data:image/png;base64,AAAA..." }` or `""` -> Rejected by `imageUrl.matches('^(https://|/assets/|/api/uploads/).+')`.
6. **Non-Zero Initial Likes**: `{ ..., likesCount: 9999 }` on create -> Rejected by `incoming().likesCount == 0`.
7. **Unauthenticated / Unverified Write**: Request with `email_verified: false` -> Rejected by `isVerified()`.
8. **Orphan Story Without Profile**: Creating a story when `/profiles/$(uid)` does not exist -> Rejected by `exists(/databases/$(database)/documents/profiles/$(request.auth.uid))`.
9. **Path ID Poisoning**: Creating `/stories/` with a 500-char or invalid ID `../admin` -> Rejected by `isValidId(storyId)`.
10. **Non-Atomic Likes Inflation**: Updating `likesCount: +50` on `/stories/{id}` without matching `/likes/{uid}` -> Rejected by `likesCount == existing().likesCount + 1` + `existsAfter(...)`.
11. **Profile Scraping (`list /profiles`)**: Querying all `/profiles` -> Rejected by `allow list: if false`.
12. **Author Hijack on Update**: Changing `authorId` or `createdAt` during story edit -> Rejected by `affectedKeys().hasOnly(...)` & immutability assertions.
