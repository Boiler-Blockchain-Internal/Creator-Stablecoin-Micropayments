"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccount } from "@/lib/account";
import { useContent } from "@/lib/content";
import PostForm from "@/components/PostForm";
import { CreatorOnly, PageShell, primaryButton } from "@/components/ui";

export default function EditPage() {
  return (
    <PageShell eyebrow="Creator tools" title="Edit your post">
      <CreatorOnly>
        <EditForm />
      </CreatorOnly>
    </PageShell>
  );
}

function EditForm() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const { user } = useAccount();
  const { getPost, updatePost } = useContent();
  const post = getPost(Number(id));

  if (!user) return null;
  if (!post || !post.userCreated || post.creatorHandle !== user.handle) {
    return (
      <div className="mt-10 rounded-3xl border border-[#D7D6CA] p-8">
        <p className="text-lg font-medium">We couldn&apos;t find that post in your account.</p>
        <Link href="/dashboard" className={`${primaryButton} mt-5 inline-block`}>Back to dashboard</Link>
      </div>
    );
  }

  return (
    <PostForm
      key={post.id}
      initial={post}
      creatorName={user.name}
      submitLabel="Save changes"
      onSubmit={(input) => {
        updatePost(post.id, input);
        router.push("/dashboard");
      }}
    />
  );
}
