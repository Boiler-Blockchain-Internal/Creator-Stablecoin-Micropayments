import Link from "next/link";

export default function Footer() {
  return (
    <footer id="about" className="border-t border-[#45483C] bg-[#171914]">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-7 text-sm text-[#B9BAAE] sm:flex-row sm:items-center sm:justify-between lg:px-10">
        <Link href="/" className="text-lg font-bold tracking-tight text-[#F2F0E7]">
          creator support<span className="text-[#D5F36A]">.</span>
        </Link>
        <nav className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/#explore" className="hover:text-white">Explore</Link>
          <Link href="/library" className="hover:text-white">My library</Link>
          <Link href="/signup" className="hover:text-white">Become a creator</Link>
        </nav>
        <p>Early preview · Testnet demo</p>
      </div>
    </footer>
  );
}
