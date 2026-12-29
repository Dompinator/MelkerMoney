import type { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  username: string;
  bio: string;
  pfpUrl: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserPortfolio {
  uid: string;
  balanceUsd: number;
  melkerCoins: number;
  totalExplosions: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CommunityStory {
  id: string;
  authorId: string;
  authorUsername: string;
  authorPfpUrl: string;
  title: string;
  role: string;
  quote: string;
  body: string;
  imageUrl: string;
  visibility: 'public';
  likesCount: number;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ArchiveStory {
  id: string;
  number: string;
  title: string;
  role: string;
  quote: string;
  body: string;
  signoff: string;
  imageUrl: string;
}

export interface FakeAdItem {
  id: string;
  tag: string;
  headline: string;
  description: string;
  buttonLabel: string;
  accentGradient: string;
  modalTitle: string;
  modalIntro: string;
  modalPunchline: string;
}
