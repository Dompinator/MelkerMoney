import React, { useRef, useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Check, ImagePlus, Link as LinkIcon, Send, Sparkles, Upload } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BODY_MAX_CHARS,
  BODY_MIN_CHARS,
  countWords,
  MEDIA_URL_MAX,
  MEDIA_URL_REGEX,
  MIN_STORY_WORDS,
  PRESET_PORTRAITS,
  QUOTE_MAX,
  QUOTE_MIN,
  resolveMediaUrl,
  ROLE_MAX,
  ROLE_MIN,
  TITLE_MAX,
  TITLE_MIN,
  uploadImageFile,
} from '../lib/validation';

interface StoryComposerProps {
  onOpenProfile: () => void;
  onPublished: () => void;
}

type ImageSourceTab = 'upload' | 'url' | 'preset';

export function StoryComposer({ onOpenProfile, onPublished }: StoryComposerProps) {
  const { user, profile, signingIn, authError, signInWithGoogle } = useAuth();

  const [title, setTitle] = useState('');
  const [role, setRole] = useState('');
  const [quote, setQuote] = useState('');
  const [body, setBody] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageTab, setImageTab] = useState<ImageSourceTab>('upload');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = countWords(body);
  const hasEnoughWords = wordCount >= MIN_STORY_WORDS && body.trim().length >= BODY_MIN_CHARS;
  const hasValidImage =
    MEDIA_URL_REGEX.test(imageUrl.trim()) && imageUrl.trim().length <= MEDIA_URL_MAX;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const url = await uploadImageFile(file, token);
      setImageUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!user || !profile) {
      setError('Sign in and save your quick profile before posting a story.');
      return;
    }

    const cleanTitle = title.trim();
    const cleanRole = role.trim();
    const cleanQuote = quote.trim();
    const cleanBody = body.trim();
    const cleanImage = imageUrl.trim();

    if (cleanTitle.length < TITLE_MIN || cleanTitle.length > TITLE_MAX) {
      setError(`Headline must be between ${TITLE_MIN} and ${TITLE_MAX} characters.`);
      return;
    }
    if (cleanRole.length < ROLE_MIN || cleanRole.length > ROLE_MAX) {
      setError(`Role/title must be between ${ROLE_MIN} and ${ROLE_MAX} characters.`);
      return;
    }
    if (cleanQuote.length < QUOTE_MIN || cleanQuote.length > QUOTE_MAX) {
      setError(`Pull quote must be between ${QUOTE_MIN} and ${QUOTE_MAX} characters.`);
      return;
    }
    if (!MEDIA_URL_REGEX.test(cleanImage) || cleanImage.length > MEDIA_URL_MAX) {
      setError('An image is required! Upload a photo, paste an https:// URL, or pick a portrait.');
      return;
    }
    if (countWords(cleanBody) < MIN_STORY_WORDS || cleanBody.length < BODY_MIN_CHARS) {
      setError(
        `Your story needs at least ${MIN_STORY_WORDS} words (currently ${countWords(cleanBody)} words).`
      );
      return;
    }
    if (cleanBody.length > BODY_MAX_CHARS) {
      setError(`Story body cannot exceed ${BODY_MAX_CHARS} characters.`);
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'stories'), {
        authorId: user.uid,
        authorUsername: profile.username,
        authorPfpUrl: profile.pfpUrl,
        title: cleanTitle,
        role: cleanRole,
        quote: cleanQuote.startsWith('“') ? cleanQuote : `“${cleanQuote.replace(/^"+|"+$/g, '')}”`,
        body: cleanBody,
        imageUrl: cleanImage,
        visibility: 'public',
        likesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle('');
      setRole('');
      setQuote('');
      setBody('');
      setImageUrl('');
      setSuccessMsg('Your Melker Story is now live in the Community Legends feed!');
      onPublished();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'stories');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="post-story" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
      <div className="rounded-2xl border border-amber-300/35 bg-[#160C24] p-6 sm:p-9">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="font-mono text-xs font-bold tracking-[0.2em] text-emerald-400 uppercase">
              Community Story Studio
            </p>
            <h2 className="mt-1 font-display text-3xl tracking-wide text-amber-300 uppercase sm:text-5xl">
              Post Your Own Melker Story
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-purple-100/75">
              Got an absurd entrepreneurial triumph? Share your own fake-guru success story. Every
              post requires an image and at least {MIN_STORY_WORDS} words.
            </p>
          </div>

          {user && profile && (
            <div className="flex items-center gap-3 rounded-xl border border-white/12 bg-[#10071B] px-3.5 py-2.5">
              <img
                src={resolveMediaUrl(profile.pfpUrl)}
                alt={profile.username}
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-lg object-cover border border-amber-300/40"
              />
              <div className="text-left">
                <div className="text-xs font-bold text-amber-300">@{profile.username}</div>
                <div className="max-w-[180px] truncate text-[11px] text-purple-200/70">
                  {profile.bio || 'No bio set'}
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenProfile}
                className="ml-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Edit Profile
              </button>
            </div>
          )}
        </div>

        {!user ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#10071B] p-8 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-display text-2xl text-white uppercase">
              Sign In to Publish Your Melker Story
            </h3>
            <p className="mx-auto max-w-md text-sm text-purple-100/75 leading-relaxed">
              Log in with Google to get your own customizable profile (picture, username, and bio)
              and post your stories to the MelkerMoney hall of fame.
            </p>
            {authError && (
              <p className="text-xs font-semibold text-rose-300">{authError}</p>
            )}
            <button
              type="button"
              onClick={signInWithGoogle}
              disabled={signingIn}
              className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-[#140821] hover:bg-amber-300 disabled:opacity-60 transition-colors min-h-[44px]"
            >
              {signingIn ? 'Signing In...' : 'Sign In with Google'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-7 grid gap-8 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="story-title"
                    className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1.5"
                  >
                    Story Headline
                  </label>
                  <input
                    id="story-title"
                    type="text"
                    required
                    minLength={TITLE_MIN}
                    maxLength={TITLE_MAX}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="MELKER YACHT LOGISTICS"
                    className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
                  />
                </div>

                <div>
                  <label
                    htmlFor="story-role"
                    className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1.5"
                  >
                    Fake Executive Title
                  </label>
                  <input
                    id="story-role"
                    type="text"
                    required
                    minLength={ROLE_MIN}
                    maxLength={ROLE_MAX}
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="VP of Unanswered Emails"
                    className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="story-quote"
                  className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1.5"
                >
                  Signature Pull Quote
                </label>
                <input
                  id="story-quote"
                  type="text"
                  required
                  minLength={QUOTE_MIN}
                  maxLength={QUOTE_MAX}
                  value={quote}
                  onChange={(e) => setQuote(e.target.value)}
                  placeholder="I bought a whiteboard and immediately became unavailable for small talk."
                  className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label
                    htmlFor="story-body"
                    className="text-xs font-bold uppercase tracking-wider text-purple-200/80"
                  >
                    Full Success Story (Minimum {MIN_STORY_WORDS} Words)
                  </label>
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      hasEnoughWords ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {wordCount} / {MIN_STORY_WORDS} words minimum
                  </span>
                </div>
                <textarea
                  id="story-body"
                  required
                  rows={7}
                  maxLength={BODY_MAX_CHARS}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Tell the world how your imaginary empire started. Remember: you need at least 38 words and an accompanying image so everyone believes your completely questionable success..."
                  className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-3 text-sm text-white leading-relaxed placeholder:text-purple-300/40"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-purple-200/60">
                  <span>Separate paragraphs with a blank line.</span>
                  <span className="font-mono tabular-nums">
                    {body.length} / {BODY_MAX_CHARS} chars
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-white/12 bg-[#10071B] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-purple-200/80">
                    Story Photo (Required)
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold ${
                      hasValidImage ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {hasValidImage ? 'Ready' : 'Missing'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#1A0F29] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setImageTab('upload')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 transition-colors ${
                      imageTab === 'upload'
                        ? 'bg-amber-400 text-[#140821] font-bold'
                        : 'text-purple-200/75 hover:text-white'
                    }`}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    Upload
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageTab('url')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 transition-colors ${
                      imageTab === 'url'
                        ? 'bg-amber-400 text-[#140821] font-bold'
                        : 'text-purple-200/75 hover:text-white'
                    }`}
                  >
                    <LinkIcon className="h-3.5 w-3.5" />
                    URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageTab('preset')}
                    className={`flex items-center justify-center gap-1 rounded-md py-1.5 transition-colors ${
                      imageTab === 'preset'
                        ? 'bg-amber-400 text-[#140821] font-bold'
                        : 'text-purple-200/75 hover:text-white'
                    }`}
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    Presets
                  </button>
                </div>

                {imageTab === 'upload' && (
                  <div>
                    <input
                      ref={fileInputRef}
                      id="story-photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="story-photo-upload"
                      className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-amber-300/40 bg-[#170D24] px-4 py-5 text-center hover:border-amber-300 transition-colors"
                    >
                      <Upload className="h-5 w-5 text-amber-300" />
                      <span className="text-xs font-bold text-amber-200">
                        {uploading ? 'Compressing & Uploading...' : 'Choose an Image File'}
                      </span>
                      <span className="text-[11px] text-purple-200/60">
                        PNG, JPG, or WebP
                      </span>
                    </label>
                  </div>
                )}

                {imageTab === 'url' && (
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    maxLength={MEDIA_URL_MAX}
                    placeholder="https://example.com/my-yacht.jpg"
                    className="w-full rounded-lg border border-white/15 bg-[#170D24] px-3 py-2 text-xs text-white placeholder:text-purple-300/40"
                  />
                )}

                {imageTab === 'preset' && (
                  <div className="grid grid-cols-4 gap-1.5 max-h-40 overflow-y-auto pr-1">
                    {PRESET_PORTRAITS.map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        title={preset.label}
                        className={`overflow-hidden rounded-md border-2 ${
                          imageUrl === preset.url
                            ? 'border-amber-300'
                            : 'border-white/10 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={resolveMediaUrl(preset.url)}
                          alt={preset.label}
                          className="h-12 w-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0A0410] aspect-[4/3] flex items-center justify-center">
                  {hasValidImage ? (
                    <img
                      src={resolveMediaUrl(imageUrl)}
                      alt="Story preview"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="p-4 text-center text-xs text-purple-200/50">
                      Photo preview appears here
                    </div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <Check
                    className={`h-4 w-4 ${
                      hasValidImage ? 'text-emerald-400' : 'text-purple-200/35'
                    }`}
                  />
                  <span className={hasValidImage ? 'text-emerald-300' : 'text-purple-200/70'}>
                    Photo attached
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check
                    className={`h-4 w-4 ${
                      hasEnoughWords ? 'text-emerald-400' : 'text-purple-200/35'
                    }`}
                  />
                  <span className={hasEnoughWords ? 'text-emerald-300' : 'text-purple-200/70'}>
                    At least {MIN_STORY_WORDS} words ({wordCount} / {MIN_STORY_WORDS})
                  </span>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
                  {successMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || uploading || !hasValidImage || !hasEnoughWords}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 text-sm font-extrabold text-[#140821] uppercase hover:bg-amber-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[46px]"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Publishing...' : 'Publish Melker Story'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
