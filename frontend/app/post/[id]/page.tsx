"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { useContent } from "@/lib/content";
import { useAccount, useIsMine } from "@/lib/account";
import { useWallet } from "@/lib/wallet";
import { formatPrice } from "@/lib/mockData";
import PurchaseModal from "@/components/PurchaseModal";
import TipButton from "@/components/TipButton";
import Avatar from "@/components/Avatar";

/*
 * Content page (planning doc: Before Thanksgiving > Content page).
 * Everyone sees the cover and description. The photos inside unlock
 * once the post is free, bought, or yours.
 */
export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const { getPost } = useContent();
  const { ready, findCreator } = useAccount();
  const { owns, saveFree } = useWallet();
  const [buying, setBuying] = useState(false);
  const [viewing, setViewing] = useState<string | null>(null);

  const post = getPost(Number(id));
  const mine = useIsMine(post ?? null);

  if (!ready) return <main className="min-h-screen bg-[#F2F0E7]" />;

  if (!post) {
    return (
      <main className="min-h-screen bg-[#F2F0E7] px-6 py-24 text-center text-[#171914]">
        <p className="text-xl">We couldn&apos;t find that post.</p>
        <p className="mt-2 text-sm text-[#747566]">It may have been removed, or it was published in another browser (demo mode).</p>
        <Link href="/#explore" className="mt-6 inline-block underline underline-offset-4">Back to explore</Link>
      </main>
    );
  }

  const isFree = post.price === 0;
  const owned = owns(post.id);
  const unlocked = isFree || owned || mine;
  const creatorAccount = findCreator(post.creatorHandle);
  const photos = post.gallery ?? [];

  return (
    <main className="min-h-screen bg-[#F2F0E7] text-[#171914]">
      <div className="mx-auto max-w-5xl px-6 py-10 lg:px-10 lg:py-14">
        <Link href="/#explore" className="text-sm text-[#747566] hover:text-[#171914]">← Back to explore</Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
          {/* Cover */}
          <div className="relative aspect-[4/3] overflow-hidden bg-[#E4E1D5]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image}
              alt={post.title}
              className={`h-full w-full object-cover transition duration-700 ${unlocked ? "" : "scale-105 blur-xl"}`}
            />
            <span className="absolute left-4 top-4 bg-[#F2F0E7] px-3 py-1.5 text-[10px] font-semibold tracking-[0.15em]">
              {post.label}
            </span>
            {!unlocked && (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="rounded-full bg-[#171914]/80 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#F2F0E7]">
                  🔒 Locked
                </span>
              </span>
            )}
          </div>

          {/* Details */}
          <div>
            <p className="text-xs text-[#747566]">
              {post.category}
              {photos.length > 0 && ` · ${photos.length} photo${photos.length === 1 ? "" : "s"} inside`}
              {post.createdAt && ` · ${new Date(post.createdAt).toLocaleDateString()}`}
            </p>
            <h1 className="mt-2 text-4xl font-medium leading-tight tracking-tight">{post.title}</h1>

            <Link href={`/creator/${post.creatorHandle}`} className="mt-4 flex items-center gap-3">
              <Avatar name={post.creator} src={creatorAccount?.avatar} />
              <span className="text-sm">
                <span className="block font-semibold">{post.creator}</span>
                <span className="text-[#747566]">@{post.creatorHandle}</span>
              </span>
            </Link>

            <p className="mt-6 leading-7 text-[#45483C]">{post.description}</p>

            <div className="mt-8 space-y-3 border-t border-[#D7D6CA] pt-6">
              {mine ? (
                <>
                  <p className="text-sm text-[#45483C]">This is your post. Buyers see it {isFree ? "for free" : `for ${formatPrice(post.price)}`}.</p>
                  <Link href={`/edit/${post.id}`} className="inline-block rounded-full bg-[#171914] px-6 py-3 text-sm font-semibold text-[#F2F0E7]">
                    Edit post
                  </Link>
                </>
              ) : unlocked ? (
                <>
                  <p className="text-sm font-semibold">
                    {owned ? "✓ Unlocked. This is in your library." : "This post is free."}
                  </p>
                  {isFree && !owned && (
                    <button onClick={() => saveFree(post.id)} className="rounded-full bg-[#171914] px-6 py-3 text-sm font-semibold text-[#F2F0E7]">
                      Add to library
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={() => setBuying(true)}
                  className="w-full rounded-full bg-[#D5F36A] px-6 py-3 text-sm font-semibold transition hover:bg-[#e3fa91]"
                >
                  Unlock for {formatPrice(post.price)}
                </button>
              )}
              {!mine && <TipButton creatorName={post.creator} creatorHandle={post.creatorHandle} />}
            </div>
          </div>
        </div>

        {/* The content itself */}
        {photos.length > 0 && (
          <section className="mt-14">
            <h2 className="text-2xl font-medium tracking-tight">Inside this post</h2>
            {unlocked ? (
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                {photos.map((src, i) => (
                  <button key={i} onClick={() => setViewing(src)} className="aspect-square overflow-hidden bg-[#E4E1D5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Photo ${i + 1} of ${photos.length}`} className="h-full w-full object-cover transition hover:scale-105" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3">
                {photos.map((_, i) => (
                  <div key={i} className="flex aspect-square items-center justify-center bg-[#E4E1D5] text-sm text-[#858576]">
                    🔒 Photo {i + 1}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Full-size photo viewer */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4" onClick={() => setViewing(null)} role="dialog" aria-modal="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={viewing} alt="" className="max-h-full max-w-full object-contain" />
          <button className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-xl" aria-label="Close">×</button>
        </div>
      )}

      <PurchaseModal item={buying ? post : null} onClose={() => setBuying(false)} />
    </main>
  );
}
