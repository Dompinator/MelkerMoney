/**
 * Security Rule Invariant Verification Suite (Dirty Dozen Payloads)
 * Maps each adversarial payload from security_spec.md to the exact rule guard in firestore.rules.
 */
import assert from 'node:assert/strict';

export interface RuleTestCase {
  name: string;
  collection: string;
  expected: 'PERMISSION_DENIED';
  guard: string;
  payload: Record<string, unknown>;
}

export const dirtyDozenCases: RuleTestCase[] = [
  {
    name: 'Shadow Field Injection on Profile',
    collection: '/profiles/user_1',
    expected: 'PERMISSION_DENIED',
    guard: 'isValidUserProfile -> keys().hasOnly([...])',
    payload: { uid: 'user_1', username: 'melker', bio: 'rich', pfpUrl: 'https://example.com/a.png', isAdmin: true },
  },
  {
    name: 'Identity Spoofing on Story',
    collection: '/stories/story_1',
    expected: 'PERMISSION_DENIED',
    guard: 'incoming().authorId == request.auth.uid',
    payload: { authorId: 'victim_uid', title: 'Fake Story' },
  },
  {
    name: 'Under-38-Word Story Bypass',
    collection: '/stories/story_2',
    expected: 'PERMISSION_DENIED',
    guard: "data.body.trim().split('\\\\s+').size() >= 38",
    payload: { body: 'Get rich quick with MelkerMoney today!' },
  },
  {
    name: 'Whitespace Padding Word-Count Spoof',
    collection: '/stories/story_3',
    expected: 'PERMISSION_DENIED',
    guard: "data.body.trim().split('\\\\s+').size() >= 38",
    payload: { body: 'word '.padEnd(140, ' ') },
  },
  {
    name: 'Base64 Blob / Missing Image Bypass',
    collection: '/stories/story_4',
    expected: 'PERMISSION_DENIED',
    guard: "isValidMediaUrl -> matches('^(https://|/assets/|/api/uploads/).+')",
    payload: { imageUrl: 'data:image/png;base64,AAAA' },
  },
  {
    name: 'Non-Zero Initial Likes',
    collection: '/stories/story_5',
    expected: 'PERMISSION_DENIED',
    guard: 'incoming().likesCount == 0',
    payload: { likesCount: 9999 },
  },
  {
    name: 'Unverified Email Write',
    collection: '/profiles/user_2',
    expected: 'PERMISSION_DENIED',
    guard: 'isVerified() -> request.auth.token.email_verified == true',
    payload: { uid: 'user_2', username: 'unverified' },
  },
  {
    name: 'Orphan Story Without Profile',
    collection: '/stories/story_6',
    expected: 'PERMISSION_DENIED',
    guard: 'exists(/databases/$(database)/documents/profiles/$(request.auth.uid))',
    payload: { authorId: 'user_no_profile' },
  },
  {
    name: 'Path ID Poisoning',
    collection: '/stories/' + 'a'.repeat(200),
    expected: 'PERMISSION_DENIED',
    guard: 'isValidId(storyId)',
    payload: {},
  },
  {
    name: 'Non-Atomic Likes Inflation',
    collection: '/stories/story_1',
    expected: 'PERMISSION_DENIED',
    guard: 'likesCount == existing().likesCount + 1 && existsAfter(...)',
    payload: { likesCount: 50 },
  },
  {
    name: 'Profile Scraping via List',
    collection: '/profiles',
    expected: 'PERMISSION_DENIED',
    guard: 'allow list: if false',
    payload: {},
  },
  {
    name: 'Author Hijack on Update',
    collection: '/stories/story_1',
    expected: 'PERMISSION_DENIED',
    guard: 'affectedKeys().hasOnly([...]) && incoming().authorId == existing().authorId',
    payload: { authorId: 'attacker_uid' },
  },
];

assert.equal(dirtyDozenCases.length, 12);
