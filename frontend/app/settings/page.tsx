"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type { Account } from "@/lib/types";
import { MAX_BIO_LENGTH, isValidSocialLink, makeHandle, useAccount } from "@/lib/account";
import { useContent } from "@/lib/content";
import { readImage } from "@/lib/image";
import { Avatar, Field, Notice, PageShell, accentButton, inputClass, primaryButton } from "@/components/ui";

// Edit profile (planning doc: Creates Profile, Option to Edit).
// Creators: name, username, bio, picture, social link. Buyers: name, picture.
export default function SettingsPage() {
  const { user, ready } = useAccount();

  return (
    <PageShell eyebrow="Your account" title="Edit profile" narrow>
      {!ready ? null : !user ? (
        <Notice
          title="Log in to edit your profile."
          text="Your profile is where buyers get to know you."
          action={<Link href="/login" className={primaryButton}>Log in</Link>}
        />
      ) : (
        // key: start the form fresh if a different account logs in
        <ProfileForm key={user.id} user={user} />
      )}
    </PageShell>
  );
}

const AVATAR_SIZE = 400; // px

function ProfileForm({ user }: { user: Account }) {
  const { updateProfile } = useAccount();
  const { renameCreator } = useContent();
  const isCreator = user.role === "creator";

  const [name, setName] = useState(user.name);
  const [handle, setHandle] = useState(user.handle);
  const [bio, setBio] = useState(user.bio ?? "");
  const [socialLink, setSocialLink] = useState(user.socialLink ?? "");
  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [avatarError, setAvatarError] = useState("");
  const [loadingAvatar, setLoadingAvatar] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const cleanHandle = makeHandle(handle);
  const socialChanged = isCreator && socialLink.trim() !== (user.socialLink ?? "");

  // Hide the "Saved" message as soon as anything changes again.
  function edit<T>(setter: (v: T) => void) {
    return (value: T) => {
      setter(value);
      setSaved(false);
    };
  }

  async function handleAvatar(file: File | undefined) {
    if (!file) return;
    setAvatarError("");
    setLoadingAvatar(true);
    try {
      edit(setAvatar)(await readImage(file, AVATAR_SIZE));
    } catch (e) {
      setAvatarError(e instanceof Error ? e.message : "Couldn't use that picture.");
    } finally {
      setLoadingAvatar(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (isCreator && !isValidSocialLink(socialLink)) {
      return setError("Add a link to your Instagram, TikTok or portfolio so we can verify you.");
    }
    try {
      const updated = updateProfile({ name, avatar, handle, bio, socialLink });
      if (isCreator && (updated.handle !== user.handle || updated.name !== user.name)) {
        renameCreator(user.handle, { name: updated.name, handle: updated.handle });
      }
      setHandle(updated.handle);
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 space-y-6" noValidate>
      {/* Picture */}
      <div className="flex items-center gap-5">
        <Avatar name={name || user.name} src={avatar} className="h-20 w-20 bg-[#D5F36A] text-2xl text-[#171914]" />
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-full border border-[#171914] px-5 py-2.5 text-sm font-semibold hover:bg-[#171914] hover:text-[#F2F0E7]">
              {loadingAvatar ? "Processing…" : avatar ? "Change picture" : "Upload a picture"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleAvatar(e.target.files?.[0])} />
            </label>
            {avatar && (
              <button type="button" onClick={() => edit(setAvatar)("")} className="text-sm text-[#747566] underline underline-offset-4">
                Remove
              </button>
            )}
          </div>
          {avatarError && <p className="mt-1.5 text-xs text-[#A23B2A]">{avatarError}</p>}
        </div>
      </div>

      <Field label="Name">
        <input className={inputClass} value={name} onChange={(e) => edit(setName)(e.target.value)} maxLength={60} autoComplete="name" />
      </Field>

      {isCreator && (
        <>
          <Field label="Username" hint={`Your profile link: /creator/${cleanHandle || "…"}`}>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#747566]">@</span>
              <input className={`${inputClass} pl-8`} value={handle} onChange={(e) => edit(setHandle)(e.target.value)} maxLength={24} autoComplete="username" />
            </div>
          </Field>

          <Field label="Bio" hint={`${bio.length}/${MAX_BIO_LENGTH} · Shown at the top of your profile.`}>
            <textarea
              className={`${inputClass} min-h-28 resize-y`}
              value={bio}
              onChange={(e) => edit(setBio)(e.target.value)}
              maxLength={MAX_BIO_LENGTH}
              placeholder="Photographer sharing behind-the-scenes shots from shoots around Purdue."
            />
          </Field>

          <Field label="Social link" hint="Instagram, TikTok or portfolio. We use it to check you're a real creator.">
            <input className={inputClass} type="url" value={socialLink} onChange={(e) => edit(setSocialLink)(e.target.value)} placeholder="https://instagram.com/you" />
          </Field>
          {socialChanged && user.verified && (
            <p className="rounded-2xl bg-[#E4E1D5] px-4 py-3 text-sm">
              Changing your social link sends your account back for verification. You won&apos;t be able to publish until it&apos;s checked again.
            </p>
          )}
        </>
      )}

      <Field label="Email" hint="Changing your email will be possible once real accounts are set up.">
        <input className={`${inputClass} cursor-not-allowed bg-[#E4E1D5] text-[#747566]`} value={user.email} disabled />
      </Field>

      {error && <p className="text-sm text-[#A23B2A]">{error}</p>}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={accentButton} disabled={loadingAvatar}>
          Save changes
        </button>
        {saved && <span className="text-sm text-[#68705A]">✓ Saved</span>}
        {isCreator && (
          <Link href={`/creator/${user.handle}`} className="text-sm underline underline-offset-4">
            View your profile
          </Link>
        )}
      </div>
    </form>
  );
}
