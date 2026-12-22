import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center bg-[#F2F0E7] text-[#171914]">
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#68705A]">404</p>
        <h1 className="mt-3 text-4xl font-medium tracking-tight sm:text-5xl">This page wandered off.</h1>
        <p className="mt-4 text-sm text-[#747566]">The link may be old, or the post was removed.</p>
        <Link
          href="/#explore"
          className="mt-8 inline-block rounded-full bg-[#171914] px-6 py-3 text-sm font-semibold text-[#F2F0E7]"
        >
          Back to explore
        </Link>
      </div>
    </main>
  );
}
