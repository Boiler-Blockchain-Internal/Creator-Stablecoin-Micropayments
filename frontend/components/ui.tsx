"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAccount } from "@/lib/account";
import { initials } from "@/lib/image";

// Shared styles for forms on the light (cream) pages.
export const inputClass =
  "w-full rounded-2xl border border-[#D7D6CA] bg-white px-4 py-3 text-sm text-[#171914] outline-none placeholder:text-[#858576] focus:border-[#171914]";

export const primaryButton =
  "rounded-full bg-[#171914] px-6 py-3 text-sm font-semibold text-[#F2F0E7] transition hover:bg-[#2B2E25] disabled:cursor-not-allowed disabled:opacity-50";

export const accentButton =
  "rounded-full bg-[#D5F36A] px-6 py-3 text-sm font-semibold text-[#171914] transition hover:bg-[#e3fa91] disabled:cursor-not-allowed disabled:opacity-50";

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-[#171914]">{label}</span>
      {hint && <span className="mt-0.5 block text-xs text-[#747566]">{hint}</span>}
      <div className="mt-2">{children}</div>
      {error && <span className="mt-1.5 block text-xs text-[#A23B2A]">{error}</span>}
    </label>
  );
}

export function PageShell({
  eyebrow,
  title,
  children,
  narrow,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  narrow?: boolean;
}) {
  return (
    <main className="min-h-screen bg-[#F2F0E7] text-[#171914]">
      <div className={`mx-auto px-6 py-14 lg:px-10 lg:py-20 ${narrow ? "max-w-xl" : "max-w-7xl"}`}>
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#68705A]">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight sm:text-5xl">{title}</h1>
        {children}
      </div>
    </main>
  );
}

// A profile picture, or the person's initials when there isn't one.
// `className` sets the size and the colors used for the initials.
export function Avatar({ name, src, className }: { name: string; src?: string; className: string }) {
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="h-full w-full object-cover" />
      ) : (
        initials(name)
      )}
    </div>
  );
}

export function Notice({ title, text, action }: { title: string; text: string; action: ReactNode }) {
  return (
    <div className="mt-12 rounded-3xl border border-[#D7D6CA] p-10 text-center">
      <p className="text-xl">{title}</p>
      <p className="mt-2 text-sm text-[#747566]">{text}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>
    </div>
  );
}

// Shows children only to a logged-in creator who is not viewing as a buyer.
export function CreatorOnly({ children }: { children: ReactNode }) {
  const { user, ready, viewAsBuyer, setViewAsBuyer } = useAccount();
  if (!ready) return null;
  if (!user) {
    return (
      <Notice
        title="Log in as a creator to continue."
        text="Creator tools are for people who share their work."
        action={
          <>
            <Link href="/login" className={primaryButton}>Log in</Link>
            <Link href="/signup" className="rounded-full border border-[#D7D6CA] px-6 py-3 text-sm font-semibold hover:border-[#171914]">
              Create an account
            </Link>
          </>
        }
      />
    );
  }
  if (user.role !== "creator") {
    return (
      <Notice
        title="This page is for creators."
        text="You're signed in with a buyer account."
        action={<Link href="/" className={primaryButton}>Back to explore</Link>}
      />
    );
  }
  if (viewAsBuyer) {
    return (
      <Notice
        title="You're viewing the site as a buyer."
        text="Switch back to use your creator tools."
        action={
          <button onClick={() => setViewAsBuyer(false)} className={primaryButton}>
            Switch back to creator
          </button>
        }
      />
    );
  }
  return <>{children}</>;
}
