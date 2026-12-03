"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount } from "@/lib/account";
import { useContent } from "@/lib/content";
import PostForm from "@/components/PostForm";
import { CreatorOnly, PageShell, primaryButton } from "@/components/ui";

export default function PublishPage() {
  return (
    <PageShell eyebrow="Creator tools" title="Publish a new post">
      <CreatorOnly>
        <PublishForm />
      </CreatorOnly>
    </PageShell>
  );
}

function PublishForm() {
  const router = useRouter();
  const { user } = useAccount();
  const { addPost } = useContent();
  if (!user) return null;

  if (!user.verified) {
    return (
      <div className="mt-10 rounded-3xl border border-[#D7D6CA] p-8">
        <p className="text-lg font-medium">Your creator account is waiting for verification.</p>
        <p className="mt-2 text-sm text-[#747566]">
          We check your social media link first so only real creators can publish. You can approve it from your dashboard in demo mode.
        </p>
        <Link href="/dashboard" className={`${primaryButton} mt-5 inline-block`}>Go to dashboard</Link>
      </div>
    );
  }

  return (
    <PostForm
      creatorName={user.name}
      submitLabel="Publish post"
      onSubmit={(input) => {
        addPost(input, { name: user.name, handle: user.handle });
        router.push("/dashboard");
      }}
    />
  );
}
