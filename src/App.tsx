import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { AuthProvider, useAuth } from './context/AuthContext';
import { PortfolioProvider, usePortfolio } from './context/PortfolioContext';
import { XpPopupProvider } from './context/XpPopupContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExplosionAndErrorView } from './components/ExplosionScreen';
import { FakeAdsSection } from './components/FakeAdsSection';
import { Header } from './components/Header';
import { HeroVault } from './components/HeroVault';
import { PortfolioModal } from './components/PortfolioModal';
import { ProfileModal } from './components/ProfileModal';
import { ScamChaosSection } from './components/ScamChaosSection';
import { ShadySupportChat } from './components/ShadySupportChat';
import { StoryCard } from './components/StoryCard';
import { StoryComposer } from './components/StoryComposer';
import { XpPopupLayer } from './components/XpPopupLayer';
import archiveStoriesRaw from './data/archiveStories.json';
import { db, handleFirestoreError, OperationType } from './lib/firebase';
import type { ArchiveStory, CommunityStory } from './types';

type FeedFilter = 'all' | 'community' | 'archive';

const archiveStories = archiveStoriesRaw as ArchiveStory[];

function MelkerMoneyContent() {
  const { user, signInWithGoogle } = useAuth();
  const { isMining, fanDb, explodingFlash, hasExploded } = usePortfolio();

  const [communityStories, setCommunityStories] = useState<CommunityStory[]>([]);
  const [storiesLoading, setStoriesLoading] = useState(true);
  const [endorsedIds, setEndorsedIds] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [viewProfileUid, setViewProfileUid] = useState<string | null>(null);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);

  useEffect(() => {
    const storiesPath = 'stories';
    const q = query(
      collection(db, storiesPath),
      where('visibility', '==', 'public'),
      limit(30)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: CommunityStory[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityStory, 'id'>),
        }));
        docs.sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() ?? 0;
          const bTime = b.createdAt?.toMillis?.() ?? 0;
          return bTime - aTime;
        });
        setCommunityStories(docs);
        setStoriesLoading(false);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, storiesPath);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!user || communityStories.length === 0) {
      setEndorsedIds(new Set());
      return;
    }
    let cancelled = false;
    Promise.all(
      communityStories.map(async (story) => {
        const likePath = `stories/${story.id}/likes/${user.uid}`;
        try {
          const snap = await getDoc(doc(db, 'stories', story.id, 'likes', user.uid));
          return snap.exists() ? story.id : null;
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, likePath);
        }
      })
    )
      .then((results) => {
        if (cancelled) return;
        setEndorsedIds(new Set(results.filter((id): id is string => Boolean(id))));
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [user, communityStories]);

  const handleEndorse = useCallback(
    async (storyId: string) => {
      if (!user) {
        await signInWithGoogle();
        return;
      }

      const alreadyEndorsed = endorsedIds.has(storyId);
      const storyRef = doc(db, 'stories', storyId);
      const likeRef = doc(db, 'stories', storyId, 'likes', user.uid);
      const batch = writeBatch(db);

      if (alreadyEndorsed) {
        batch.delete(likeRef);
        batch.update(storyRef, { likesCount: increment(-1) });
      } else {
        batch.set(likeRef, {
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
        batch.update(storyRef, { likesCount: increment(1) });
      }

      try {
        await batch.commit();
        setEndorsedIds((prev) => {
          const next = new Set(prev);
          if (alreadyEndorsed) next.delete(storyId);
          else next.add(storyId);
          return next;
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `stories/${storyId}/likes/${user.uid}`);
      }
    },
    [user, endorsedIds, signInWithGoogle]
  );

  const handleDeleteStory = useCallback(async (storyId: string) => {
    const path = `stories/${storyId}`;
    try {
      await deleteDoc(doc(db, 'stories', storyId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }, []);

  const filteredCommunity = useMemo(() => {
    if (!searchTerm.trim()) return communityStories;
    const q = searchTerm.toLowerCase();
    return communityStories.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.authorUsername.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q)
    );
  }, [communityStories, searchTerm]);

  const filteredArchive = useMemo(() => {
    if (!searchTerm.trim()) return archiveStories;
    const q = searchTerm.toLowerCase();
    return archiveStories.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.body.toLowerCase().includes(q)
    );
  }, [searchTerm]);

  if (explodingFlash || hasExploded) {
    return <ExplosionAndErrorView />;
  }

  const showCommunity = filter === 'all' || filter === 'community';
  const showArchive = filter === 'all' || filter === 'archive';

  const shakeClass =
    isMining && fanDb >= 760
      ? 'animate-shake-heavy'
      : isMining && fanDb >= 420
        ? 'animate-shake-mild'
        : '';

  return (
    <div id="top" className={`min-h-screen flex flex-col ${shakeClass}`}>
      {isMining && fanDb >= 500 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 transition-opacity duration-200"
          style={{
            boxShadow: `inset 0 0 ${Math.round((fanDb - 450) / 4)}px rgba(244, 63, 94, ${Math.min(0.65, (fanDb - 450) / 800)})`,
          }}
        />
      )}

      <Header
        onOpenProfile={() => {
          setViewProfileUid(null);
          setProfileModalOpen(true);
        }}
        onOpenPortfolio={() => setPortfolioModalOpen(true)}
      />

      <main className="flex-1">
        <HeroVault onOpenPortfolio={() => setPortfolioModalOpen(true)} />
        <FakeAdsSection />
        <ScamChaosSection />

        <section id="stories" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6">
          <div className="rounded-2xl border border-amber-300/35 bg-[#160C24] p-6 sm:p-8 text-center mb-6">
            <p className="font-mono text-xs font-bold tracking-[0.2em] text-emerald-400 uppercase">
              Real Ambition. Unreal Confidence.
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-wide text-amber-300 uppercase sm:text-5xl">
              Melker Success Stories
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-purple-100/75">
              Read the official Melker Archive alongside real community legends submitted by
              logged-in members.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="inline-flex rounded-xl bg-[#10071B] p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => setFilter('all')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    filter === 'all'
                      ? 'bg-amber-400 text-[#140821]'
                      : 'text-purple-200/75 hover:text-white'
                  }`}
                >
                  All Stories ({communityStories.length + archiveStories.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('community')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    filter === 'community'
                      ? 'bg-amber-400 text-[#140821]'
                      : 'text-purple-200/75 hover:text-white'
                  }`}
                >
                  Community ({communityStories.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter('archive')}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                    filter === 'archive'
                      ? 'bg-amber-400 text-[#140821]'
                      : 'text-purple-200/75 hover:text-white'
                  }`}
                >
                  Official Archive ({archiveStories.length})
                </button>
              </div>

              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search legends, roles, or @usernames..."
                aria-label="Search stories"
                className="w-full sm:w-72 rounded-xl border border-white/15 bg-[#10071B] px-3.5 py-2 text-sm text-white placeholder:text-purple-300/45"
              />
            </div>
          </div>

          <div className="space-y-6">
            {showCommunity && (
              <>
                {storiesLoading ? (
                  <div className="rounded-2xl border border-white/10 bg-[#160C24] p-8 text-center text-sm text-purple-200/70">
                    Loading community stories...
                  </div>
                ) : filteredCommunity.length === 0 && filter === 'community' ? (
                  <div className="rounded-2xl border border-white/10 bg-[#160C24] p-8 text-center space-y-3">
                    <p className="text-sm text-purple-100/80">
                      {searchTerm
                        ? 'No community stories matched your search.'
                        : 'No community stories have been posted yet. Be the first legend!'}
                    </p>
                    <a
                      href="#post-story"
                      className="inline-flex items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-[#140821] hover:bg-amber-300"
                    >
                      Write the First Story
                    </a>
                  </div>
                ) : (
                  filteredCommunity.map((story) => (
                    <StoryCard
                      key={story.id}
                      variant="community"
                      story={story}
                      currentUserId={user?.uid}
                      hasEndorsed={endorsedIds.has(story.id)}
                      onEndorse={handleEndorse}
                      onDelete={handleDeleteStory}
                      onOpenAuthor={(uid) => {
                        setViewProfileUid(uid);
                        setProfileModalOpen(true);
                      }}
                    />
                  ))
                )}
              </>
            )}

            {showArchive &&
              filteredArchive.map((story) => (
                <StoryCard key={story.id} variant="archive" story={story} />
              ))}
          </div>
        </section>

        <StoryComposer
          onOpenProfile={() => {
            setViewProfileUid(null);
            setProfileModalOpen(true);
          }}
          onPublished={() => {
            setFilter('all');
          }}
        />
      </main>

      <footer className="border-t border-white/10 py-8 px-4 text-center text-xs text-purple-200/55">
        MelkerMoney is a parody project. No real financial services, downloads, or investment advice
        are provided.
      </footer>

      <ProfileModal
        isOpen={profileModalOpen}
        viewUid={viewProfileUid}
        onClose={() => setProfileModalOpen(false)}
      />

      <PortfolioModal
        isOpen={portfolioModalOpen}
        onClose={() => setPortfolioModalOpen(false)}
      />

      <ShadySupportChat />
      <XpPopupLayer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <PortfolioProvider>
          <XpPopupProvider>
            <MelkerMoneyContent />
          </XpPopupProvider>
        </PortfolioProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
