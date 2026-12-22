"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount } from "@/lib/account";
import { useContent } from "@/lib/content";
import { formatPrice } from "@/lib/mockData";
import { shortAddress, useWallet } from "@/lib/wallet";
import { CreatorOnly, PageShell, accentButton, primaryButton } from "@/components/ui";

// Creator dashboard (planning doc: View Profile, View Earnings,
// View app as Buyer, Option to Edit).
export default function DashboardPage() {
  return (
    <PageShell eyebrow="Creator tools" title="Your dashboard">
      <CreatorOnly>
        <Dashboard />
      </CreatorOnly>
    </PageShell>
  );
}

function Dashboard() {
  const router = useRouter();
  const { user, approveCreator, setViewAsBuyer } = useAccount();
  const { posts, deletePost, storageFull } = useContent();
  const { purchases } = useWallet();
  if (!user) return null;

  const myPosts = posts.filter((p) => p.userCreated && p.creatorHandle === user.handle);
  const myIds = new Set(myPosts.map((p) => p.id));
  const sales = purchases.filter(
    (p) => p.status === "confirmed" && p.kind !== "tip" && myIds.has(p.itemId)
  );
  const tips = purchases.filter(
    (p) => p.status === "confirmed" && p.kind === "tip" && p.creatorHandle === user.handle
  );
  const earnings = [...sales, ...tips].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const earned = earnings.reduce((sum, p) => sum + p.amount, 0);
  const paidCount = myPosts.filter((p) => p.price > 0).length;

  function viewAsBuyer() {
    setViewAsBuyer(true);
    router.push("/#explore");
  }

  return (
    <>
      <p className="mt-3 text-sm text-[#747566]">
        Signed in as {user.name} ·{" "}
        <Link href={`/creator/${user.handle}`} className="underline underline-offset-4">/creator/{user.handle}</Link>
      </p>

      {storageFull && (
        <div className="mt-8 rounded-3xl border border-[#A23B2A] bg-[#F3D5CF] p-5 text-sm text-[#5C1F14]">
          <p className="font-semibold">Your browser is out of space for posts.</p>
          <p className="mt-1">Your latest changes may not stay after a refresh. Try fewer or smaller photos, or delete an old post. This limit goes away once posts are saved online.</p>
        </div>
      )}

      {!user.verified && (
        <div className="mt-8 flex flex-col gap-4 rounded-3xl bg-[#171914] p-6 text-[#F2F0E7] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#D5F36A]">Verification pending</p>
            <p className="mt-1 max-w-xl text-sm text-[#B9BAAE]">
              We&apos;ll check {user.socialLink ? <span className="break-all">{user.socialLink}</span> : "your social link"} to make sure you&apos;re a real creator. You can publish once you&apos;re verified.
            </p>
          </div>
          <button onClick={approveCreator} className={`${accentButton} shrink-0`}>Approve me (demo)</button>
        </div>
      )}

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <Stat label="Total earned" value={`${earned.toFixed(2)} USDC`} highlight />
        <Stat label="Sales" value={String(sales.length)} />
        <Stat label="Tips" value={String(tips.length)} />
        <Stat label="Posts" value={`${myPosts.length} (${paidCount} paid)`} />
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/publish" className={user.verified ? accentButton : `${accentButton} pointer-events-none opacity-50`} aria-disabled={!user.verified}>
          + Publish new post
        </Link>
        <button onClick={viewAsBuyer} className="rounded-full border border-[#171914] px-6 py-3 text-sm font-semibold hover:bg-[#171914] hover:text-[#F2F0E7]">
          View the site as a buyer
        </button>
      </div>

      {/* My posts */}
      <h2 className="mt-14 text-2xl font-medium tracking-tight">Your posts</h2>
      {myPosts.length === 0 ? (
        <p className="py-10 text-[#747566]">
          No posts yet. {user.verified ? "Publish your first one to get started." : "Get verified, then publish your first one."}
        </p>
      ) : (
        <div className="mt-4 divide-y divide-[#D7D6CA] border-y border-[#D7D6CA]">
          {myPosts.map((post) => {
            const postSales = sales.filter((s) => s.itemId === post.id);
            return (
              <div key={post.id} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={post.image} alt="" className="h-20 w-28 shrink-0 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#747566]">{post.category} · {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}</p>
                  <p className="mt-1 truncate text-lg font-medium">{post.title}</p>
                  <p className="text-sm text-[#747566]">
                    {formatPrice(post.price)} · {postSales.length} sale{postSales.length === 1 ? "" : "s"} · {postSales.reduce((s, p) => s + p.amount, 0).toFixed(2)} USDC earned
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link href={`/post/${post.id}`} className="rounded-full border border-[#D7D6CA] px-4 py-2 text-sm hover:border-[#171914]">View</Link>
                  <Link href={`/edit/${post.id}`} className="rounded-full border border-[#D7D6CA] px-4 py-2 text-sm hover:border-[#171914]">Edit</Link>
                  <button
                    onClick={() => {
                      if (window.confirm(`Delete "${post.title}"? This can't be undone.`)) deletePost(post.id);
                    }}
                    className="rounded-full border border-[#D7D6CA] px-4 py-2 text-sm text-[#A23B2A] hover:border-[#A23B2A]"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Recent earnings: sales and tips */}
      <h2 className="mt-14 text-2xl font-medium tracking-tight">Recent earnings</h2>
      {earnings.length === 0 ? (
        <p className="py-10 text-[#747566]">Nothing yet. When someone unlocks one of your posts or sends you a tip, it shows up here.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="text-xs uppercase tracking-widest text-[#747566]">
              <tr>
                <th className="py-3 font-normal">From</th>
                <th className="py-3 font-normal">Date</th>
                <th className="py-3 font-normal">Amount</th>
                <th className="py-3 font-normal">Tx</th>
              </tr>
            </thead>
            <tbody>
              {earnings.map((s) => (
                <tr key={s.id} className="border-t border-[#D7D6CA]">
                  <td className="max-w-[280px] truncate py-4 pr-4">
                    {s.kind === "tip"
                      ? `Tip${s.note ? ` · "${s.note}"` : ""}`
                      : `Sale · ${myPosts.find((p) => p.id === s.itemId)?.title ?? "Removed post"}`}
                  </td>
                  <td className="py-4 pr-4 text-[#747566]">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="py-4 pr-4">{formatPrice(s.amount)}</td>
                  <td className="py-4 font-mono text-xs text-[#747566]">{shortAddress(s.txHash)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-6 text-xs text-[#858576]">
        Demo mode: earnings count purchases and tips made in this browser. The backend will track real sales across all buyers.
      </p>
      <Link href={`/creator/${user.handle}`} className={`${primaryButton} mt-8 inline-block`}>View your public profile</Link>
    </>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-5 ${highlight ? "bg-[#171914] text-[#F2F0E7]" : "border border-[#D7D6CA]"}`}>
      <p className={`text-xs uppercase tracking-widest ${highlight ? "text-[#B9BAAE]" : "text-[#747566]"}`}>{label}</p>
      <p className={`mt-2 text-2xl ${highlight ? "text-[#D5F36A]" : ""}`}>{value}</p>
    </div>
  );
}
