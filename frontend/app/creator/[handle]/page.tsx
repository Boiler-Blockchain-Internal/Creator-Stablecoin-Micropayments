"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import type { ContentItem } from "@/lib/types";
import { useContent } from "@/lib/content";
import { useAccount } from "@/lib/account";
import ContentCard from "@/components/ContentCard";
import PurchaseModal from "@/components/PurchaseModal";
import { Avatar } from "@/components/ui";

// Creator profile page: /creator/mayachen
// Later this reads from a Supabase "profiles" table by handle.

export default function CreatorPage() {
  const { handle } = useParams<{ handle: string }>();
  const [openItem, setOpenItem] = useState<ContentItem | null>(null);

  const { posts } = useContent();
  const { findCreator, ready, user, viewAsBuyer } = useAccount();
  const account = findCreator(handle);
  const isOwnProfile = Boolean(account && user && !viewAsBuyer && user.id === account.id);

  const works = posts.filter((item) => item.creatorHandle === handle);
  const creatorName = account?.name ?? works[0]?.creator;
  // Sample creators count as verified; new accounts once approved.
  const verified = account ? account.verified : works.length > 0;

  if (!ready) return <main className="min-h-screen bg-[#F2F0E7]" />;

  if (!creatorName) {
    return (
      <main className="min-h-screen bg-[#F2F0E7] px-6 py-24 text-center text-[#171914]">
        <p className="text-xl">We couldn&apos;t find that creator.</p>
        <Link href="/#explore" className="mt-4 inline-block underline underline-offset-4">
          Back to explore
        </Link>
      </main>
    );
  }

  const paidCount = works.filter((w) => w.price > 0).length;

  return (
    <main className="min-h-screen bg-[#F2F0E7] text-[#171914]">
      <section className="bg-[#171914] text-[#F2F0E7]">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-14 sm:flex-row sm:items-end lg:px-10">
          <Avatar name={creatorName} src={account?.avatar} className="h-24 w-24 bg-[#D5F36A] text-3xl text-[#171914]" />
          <div className="flex-1">
            <p className="text-sm text-[#B9BAAE]">@{handle}</p>
            <h1 className="mt-1 text-4xl font-medium tracking-tight sm:text-5xl">
              {creatorName}
            </h1>
            <p className={`mt-3 flex items-center gap-2 text-xs uppercase tracking-widest ${verified ? "text-[#D5F36A]" : "text-[#B9BAAE]"}`}>
              <span className={`h-2 w-2 rounded-full ${verified ? "bg-[#D5F36A]" : "bg-[#B9BAAE]"}`} />
              {verified ? "Verified creator" : "Verification pending"}
            </p>
            {account?.bio && (
              <p className="mt-4 max-w-xl whitespace-pre-line text-sm leading-6 text-[#D7D6CA]">{account.bio}</p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
              {account?.socialLink && (
                <a href={account.socialLink} target="_blank" rel="noopener noreferrer nofollow" className="text-[#B9BAAE] underline underline-offset-4 hover:text-white">
                  {account.socialLink.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                </a>
              )}
              {isOwnProfile && (
                <Link href="/settings" className="rounded-full border border-[#45483C] px-4 py-1.5 font-semibold hover:border-[#D5F36A]">
                  Edit profile
                </Link>
              )}
            </div>
          </div>
          <div className="flex gap-8 text-sm">
            <div>
              <p className="text-2xl">{works.length}</p>
              <p className="text-[#B9BAAE]">pieces</p>
            </div>
            <div>
              <p className="text-2xl">{paidCount}</p>
              <p className="text-[#B9BAAE]">paid</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        {works.length === 0 && (
          <p className="py-10 text-center text-[#747566]">No posts yet. Check back soon.</p>
        )}
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((item, i) => (
            <ContentCard key={item.id} item={item} index={i} onOpen={setOpenItem} />
          ))}
        </div>
      </div>

      <PurchaseModal item={openItem} onClose={() => setOpenItem(null)} />
    </main>
  );
}
