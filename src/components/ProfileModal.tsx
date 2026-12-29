import React, { useEffect, useRef, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { LogOut, Upload, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BIO_MAX,
  MEDIA_URL_MAX,
  MEDIA_URL_REGEX,
  PRESET_PORTRAITS,
  resolveMediaUrl,
  uploadImageFile,
  USERNAME_MAX,
  USERNAME_MIN,
  USERNAME_REGEX,
} from '../lib/validation';
import type { UserProfile } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  viewUid: string | null;
  onClose: () => void;
}

export function ProfileModal({ isOpen, viewUid, onClose }: ProfileModalProps) {
  const { user, profile, saveProfile, signOut } = useAuth();
  const isViewingOther = Boolean(viewUid && viewUid !== user?.uid);

  const [viewedProfile, setViewedProfile] = useState<UserProfile | null>(null);
  const [loadingOther, setLoadingOther] = useState(false);

  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [pfpUrl, setPfpUrl] = useState(PRESET_PORTRAITS[0].url);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setError(null);
    setSavedNotice(false);

    if (isViewingOther && viewUid) {
      setLoadingOther(true);
      const path = `profiles/${viewUid}`;
      getDoc(doc(db, 'profiles', viewUid))
        .then((snap) => {
          setViewedProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        })
        .catch((err) => {
          handleFirestoreError(err, OperationType.GET, path);
        })
        .finally(() => setLoadingOther(false));
    } else if (profile) {
      setUsername(profile.username);
      setBio(profile.bio);
      setPfpUrl(profile.pfpUrl);
    }
  }, [isOpen, isViewingOther, viewUid, profile]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setError(null);
    try {
      const token = await user.getIdToken();
      const uploadedUrl = await uploadImageFile(file, token);
      setPfpUrl(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload profile photo.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedNotice(false);

    const trimmedUsername = username.trim();
    const trimmedBio = bio.trim();
    const trimmedPfp = pfpUrl.trim();

    if (!USERNAME_REGEX.test(trimmedUsername)) {
      setError(
        `Username must be ${USERNAME_MIN}–${USERNAME_MAX} characters using letters, numbers, _, ., or -.`
      );
      return;
    }
    if (trimmedBio.length > BIO_MAX) {
      setError(`Bio must be ${BIO_MAX} characters or fewer.`);
      return;
    }
    if (!MEDIA_URL_REGEX.test(trimmedPfp) || trimmedPfp.length > MEDIA_URL_MAX) {
      setError('Profile picture must be an uploaded photo, preset portrait, or valid https:// URL.');
      return;
    }

    setSaving(true);
    try {
      await saveProfile({
        username: trimmedUsername,
        bio: trimmedBio,
        pfpUrl: trimmedPfp,
      });
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-amber-300/45 bg-[#170D24] p-6 text-[#FAF7F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile dialog"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-purple-200/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {isViewingOther ? (
          loadingOther ? (
            <div className="py-10 text-center text-sm text-purple-200/75">
              Loading member profile...
            </div>
          ) : viewedProfile ? (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <img
                  src={resolveMediaUrl(viewedProfile.pfpUrl)}
                  alt={viewedProfile.username}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 rounded-xl object-cover border border-amber-300/40 bg-purple-950"
                />
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-emerald-400">
                    MelkerMoney Member
                  </p>
                  <h2
                    id="profile-modal-title"
                    className="font-display text-3xl text-amber-300 tracking-wide"
                  >
                    @{viewedProfile.username}
                  </h2>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#10071B] p-4 text-sm text-purple-100/85 leading-relaxed">
                {viewedProfile.bio || 'No bio added yet. Too busy acquiring imaginary assets.'}
              </div>
            </div>
          ) : (
            <div className="py-8 text-center text-sm text-purple-200/75">
              This member profile could not be found.
            </div>
          )
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-emerald-400">
                Quick Member Profile
              </p>
              <h2
                id="profile-modal-title"
                className="mt-1 font-display text-3xl tracking-wide text-amber-300 uppercase"
              >
                Your Melker Identity
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-[#10071B] p-4">
              <img
                src={resolveMediaUrl(pfpUrl || PRESET_PORTRAITS[0].url)}
                alt="Profile preview"
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-xl object-cover border border-amber-300/40 bg-purple-950"
              />
              <div className="flex-1 space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                  id="pfp-upload-input"
                />
                <div className="flex flex-wrap gap-2">
                  <label
                    htmlFor="pfp-upload-input"
                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-amber-300/40 bg-amber-400/15 px-3 py-2 text-xs font-bold text-amber-200 hover:bg-amber-400/25 transition-colors"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                  </label>
                </div>
                <p className="text-[11px] text-purple-200/65">
                  Or paste an https:// URL below, or pick a Melker Guru portrait.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-2">
                Quick Guru Avatars
              </label>
              <div className="grid grid-cols-6 gap-2">
                {PRESET_PORTRAITS.slice(0, 6).map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setPfpUrl(preset.url)}
                    title={preset.label}
                    className={`overflow-hidden rounded-lg border-2 transition-all ${
                      pfpUrl === preset.url
                        ? 'border-amber-300 scale-105'
                        : 'border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={resolveMediaUrl(preset.url)}
                      alt={preset.label}
                      className="h-11 w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-pfp-url"
                className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1.5"
              >
                Profile Image URL
              </label>
              <input
                id="profile-pfp-url"
                type="text"
                value={pfpUrl}
                onChange={(e) => setPfpUrl(e.target.value)}
                maxLength={MEDIA_URL_MAX}
                placeholder="https://..."
                className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
              />
            </div>

            <div>
              <label
                htmlFor="profile-username"
                className="block text-xs font-bold uppercase tracking-wider text-purple-200/80 mb-1.5"
              >
                Username
              </label>
              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                minLength={USERNAME_MIN}
                maxLength={USERNAME_MAX}
                required
                placeholder="melker_legend"
                className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
              />
              <p className="mt-1 text-[11px] text-purple-200/60">
                2–30 characters: letters, numbers, underscores, dots, or hyphens.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="profile-bio"
                  className="block text-xs font-bold uppercase tracking-wider text-purple-200/80"
                >
                  Short Bio
                </label>
                <span className="font-mono text-[11px] text-purple-200/60 tabular-nums">
                  {bio.length} / {BIO_MAX}
                </span>
              </div>
              <textarea
                id="profile-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={BIO_MAX}
                rows={3}
                placeholder="Tell everyone how you turned 0 kr into pure confidence..."
                className="w-full rounded-lg border border-white/15 bg-[#10071B] px-3.5 py-2.5 text-sm text-white placeholder:text-purple-300/40"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-rose-400/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-semibold text-rose-200">
                {error}
              </div>
            )}

            {savedNotice && (
              <div className="rounded-lg border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-200">
                Profile updated! Your new identity is live.
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onClose();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-purple-100 hover:bg-white/10 transition-colors min-h-[40px]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>

              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-[#140821] hover:bg-amber-300 disabled:opacity-60 transition-colors min-h-[40px]"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
