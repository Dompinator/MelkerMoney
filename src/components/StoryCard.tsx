import { useState } from 'react';
import { Flame, ImageOff, Trash2 } from 'lucide-react';
import { countWords, resolveMediaUrl } from '../lib/validation';
import type { ArchiveStory, CommunityStory } from '../types';

interface StoryCardProps {
  variant: 'archive' | 'community';
  story: ArchiveStory | CommunityStory;
  currentUserId?: string;
  hasEndorsed?: boolean;
  onEndorse?: (storyId: string) => void;
  onDelete?: (storyId: string) => void;
  onOpenAuthor?: (uid: string) => void;
}

export function StoryCard({
  variant,
  story,
  currentUserId,
  hasEndorsed = false,
  onEndorse,
  onDelete,
  onOpenAuthor,
}: StoryCardProps) {
  const [imgError, setImgError] = useState(false);

  const isCommunity = variant === 'community';
  const communityStory = isCommunity ? (story as CommunityStory) : null;
  const archiveStory = !isCommunity ? (story as ArchiveStory) : null;
  const paragraphs = story.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const wordCount = countWords(story.body);

  const isOwner = Boolean(
    isCommunity && currentUserId && communityStory?.authorId === currentUserId
  );

  const formattedDate =
    communityStory?.createdAt && typeof communityStory.createdAt.toDate === 'function'
      ? communityStory.createdAt.toDate().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        })
      : 'Just now';

  return (
    <article className="grid overflow-hidden rounded-2xl border border-white/12 bg-[#160C24] md:grid-cols-[290px_1fr] items-stretch">
      <div className="relative min-h-[260px] bg-[#0B0512]">
        {imgError ? (
          <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 bg-gradient-to-br from-purple-950 to-[#12081E] p-6 text-center">
            <ImageOff className="h-8 w-8 text-amber-300/60" />
            <span className="text-xs font-semibold text-purple-200/70">{story.title}</span>
          </div>
        ) : (
          <img
            src={resolveMediaUrl(story.imageUrl)}
            alt={`${story.title} portrait`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full max-h-[420px] md:max-h-none object-cover object-top"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/40 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 px-3 py-2.5 text-center font-mono text-[11px] font-bold tracking-wider text-amber-300 uppercase">
          {isCommunity ? 'Community Legend' : 'Verified Melker Energy'}
        </div>
      </div>

      <div className="flex flex-col justify-between p-6 sm:p-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-purple-200/70">
            <span>
              {isCommunity
                ? `Community Story · ${formattedDate} · ${wordCount} words`
                : `Success File ${archiveStory?.number} · Official Archive · ${wordCount} words`}
            </span>
            <span className="font-mono text-emerald-400">
              {isCommunity ? 'Member Verified' : 'Featured'}
            </span>
          </div>

          <h3 className="mt-3 font-display text-3xl tracking-wide text-amber-300 uppercase sm:text-4xl">
            {story.title}
          </h3>
          <p className="mt-0.5 text-xs font-bold tracking-wider text-purple-200/75 uppercase">
            {story.role}
          </p>

          <blockquote className="my-5 rounded-xl border border-white/10 bg-[#10071B] px-4 py-3.5 text-sm sm:text-base font-semibold text-amber-100 leading-relaxed">
            {story.quote}
          </blockquote>

          <div className="space-y-3 text-sm sm:text-[15px] text-purple-50/85 leading-relaxed">
            {paragraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
          {isCommunity && communityStory ? (
            <button
              type="button"
              onClick={() => onOpenAuthor?.(communityStory.authorId)}
              className="flex items-center gap-2.5 text-left group min-h-[40px]"
            >
              <img
                src={resolveMediaUrl(communityStory.authorPfpUrl)}
                alt={communityStory.authorUsername}
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-lg object-cover bg-purple-950 border border-white/15"
              />
              <div>
                <div className="text-xs font-bold text-amber-300 group-hover:underline">
                  @{communityStory.authorUsername}
                </div>
                <div className="text-[11px] text-purple-200/60">View member profile</div>
              </div>
            </button>
          ) : (
            <div className="text-xs font-bold text-amber-300">
              {archiveStory?.signoff}{' '}
              <span className="ml-1 font-normal text-purple-200/60">
                MelkerMoney member since &ldquo;recently&rdquo;
              </span>
            </div>
          )}

          {isCommunity && communityStory && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEndorse?.(communityStory.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold transition-colors min-h-[40px] ${
                  hasEndorsed
                    ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                    : 'border-white/15 bg-white/5 text-purple-100 hover:bg-white/10'
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>Verify Vibes</span>
                <span className="font-mono tabular-nums">({communityStory.likesCount})</span>
              </button>

              {isOwner && (
                <button
                  type="button"
                  onClick={() => onDelete?.(communityStory.id)}
                  aria-label="Delete your story"
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors min-h-[40px]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
