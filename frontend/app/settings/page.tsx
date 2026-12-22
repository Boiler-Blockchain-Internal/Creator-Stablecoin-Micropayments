"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useAccount } from "@/lib/account";
import { useContent } from "@/lib/content";
import { readImage } from "@/lib/images";
import Avatar from "@/components/Avatar";
import { Field, PageShell, inputClass, primaryButton } from "@/components/ui";

// Profile (planning doc: Creator / Buyer > Creates Profile).
export default function SettingsPage() {
  const { user, ready } = useAccount();
  return (
    <PageShell eyebrow="Account" title="Your profile" narrow>
      {!ready ? null : !user ? (
        <div className="mt-10 rounded-3xl border border-[#D7D6CA] p-8 text-center">
          <p className="text-lg">Log in to edit your profile.</p>
          <Link href="/login" className={`${primaryButton} mt-5 inline-block`}>Log in</Link>
        </div>
      ) : (
        <ProfileForm key={user.id} />
      )}
    </PageShell>
  );
}

function ProfileForm() {
  const { user, updateProfile } = useAccount();
  const { renameCreator } = useContent();
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [socialLink, setSocialLink] = useState(user?.socialLink ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!saved) return;
    const t = setTimeout(() => setSaved(false), 2500);
    return () => clearTimeout(t);
  }, [saved]);

  if (!user) return null;
  const isCreator = user.role === "creator";

  async function handleAvatar(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      setAvatar(await readImage(file, 300, 0.85));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't use that picture.");
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Enter your name.");
    if (isCreator && socialLink.trim() && !/^https?:\/\/\S+\.\S+/.test(socialLink.trim())) {
      return setError("The social link should start with https://");
    }
    updateProfile({ name, bio, avatar, socialLink });
    if (isCreator && user) renameCreator(user.handle, name.trim());
    setSaved(true);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-6" noValidate>
      <div className="flex items-center gap-5">
        <Avatar name={name || user.name} src={avatar} size={80} />
        <div className="flex flex-wrap gap-3">
          <label className="cursor-pointer rounded-full border border-[#171914] px-5 py-2.5 text-sm font-semibold hover:bg-[#171914] hover:text-[#F2F0E7]">
            {avatar ? "Change picture" : "Add a picture"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleAvatar(e.target.files?.[0])} />
          </label>
          {avatar && (
            <button type="button" onClick={() => setAvatar("")} className="text-sm text-[#747566] underline underline-offset-4">
              Remove
            </button>
          )}
        </div>
      </div>

      <Field label="Name">
        <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      </Field>

      <Field label="Bio" hint={isCreator ? "Shown on your creator page. What do you make?" : "A few words about you."}>
        <textarea className={`${inputClass} min-h-24 resize-y`} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={240} placeholder={isCreator ? "Travel photographer sharing behind-the-scenes shots." : ""} />
      </Field>

      {isCreator && (
        <Field label="Social media link" hint="Used to verify you're a real creator.">
          <input className={inputClass} type="url" value={socialLink} onChange={(e) => setSocialLink(e.target.value)} placeholder="https://instagram.com/yourname" />
        </Field>
      )}

      <div className="rounded-2xl bg-[#E4E1D5] px-4 py-3 text-sm text-[#45483C]">
        <p>Email: {user.email} {user.emailVerified ? "· ✓ verified" : "· not verified"}</p>
        <p className="mt-1">Account type: {isCreator ? `Creator (@${user.handle})` : "Buyer"}</p>
        {isCreator && <p className="mt-1">Creator status: {user.verified ? "✓ verified" : "pending verification"}</p>}
      </div>

      {error && <p className="text-sm text-[#A23B2A]">{error}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className={primaryButton}>Save profile</button>
        {saved && <span className="text-sm font-semibold text-[#4A6B1F]">✓ Saved</span>}
        {isCreator && (
          <Link href={`/creator/${user.handle}`} className="text-sm underline underline-offset-4">View public page</Link>
        )}
      </div>
    </form>
  );
}
