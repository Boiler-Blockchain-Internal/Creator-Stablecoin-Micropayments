"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { shortAddress, useWallet } from "@/lib/wallet";
import { useAccount } from "@/lib/account";
import Avatar from "./Avatar";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { address, balance, connecting, connect, disconnect } = useWallet();
  const { user, ready, viewAsBuyer, setViewAsBuyer, logOut } = useAccount();
  const [walletOpen, setWalletOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isCreator = user?.role === "creator" && !viewAsBuyer;
  const links = [
    { href: "/#explore", label: "Explore" },
    { href: "/library", label: "My library" },
    ...(isCreator
      ? [
          { href: "/dashboard", label: "Dashboard" },
          { href: "/publish", label: "Publish" },
        ]
      : [{ href: "/#creators", label: "For creators" }]),
  ];

  const closeMenus = () => {
    setWalletOpen(false);
    setAccountOpen(false);
    setMobileOpen(false);
  };

  return (
    <>
      {user?.role === "creator" && viewAsBuyer && (
        <div className="bg-[#D5F36A] text-[#171914]">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-6 py-2 text-sm lg:px-10">
            <span>You&apos;re viewing the site as a buyer.</span>
            <button
              onClick={() => {
                setViewAsBuyer(false);
                router.push("/dashboard");
              }}
              className="font-semibold underline underline-offset-4"
            >
              Switch back to creator
            </button>
          </div>
        </div>
      )}

      <nav className="border-b border-[#45483C]/60 bg-[#171914] text-[#F2F0E7]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-10">
          <Link href="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
            creator support<span className="text-[#D5F36A]">.</span>
          </Link>

          <div className="hidden items-center gap-7 text-sm text-[#B9BAAE] md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={pathname === link.href ? "text-[#D5F36A]" : "transition hover:text-white"}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {/* Phone menu */}
            <button
              onClick={() => {
                setMobileOpen((o) => !o);
                setAccountOpen(false);
                setWalletOpen(false);
              }}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#45483C] md:hidden"
              aria-label="Menu"
              aria-expanded={mobileOpen}
            >
              <span className="text-lg leading-none">{mobileOpen ? "×" : "☰"}</span>
            </button>

            {/* Account */}
            {ready && !user && (
              <>
                <Link href="/login" className="hidden px-3 py-2 text-sm text-[#B9BAAE] transition hover:text-white sm:inline">
                  Log in
                </Link>
                <Link href="/signup" className="hidden rounded-full border border-[#656957] px-4 py-2 text-sm transition hover:border-[#D5F36A] hover:text-[#D5F36A] sm:inline-block">
                  Sign up
                </Link>
              </>
            )}
            {ready && user && (
              <div className="relative">
                <button
                  onClick={() => {
                    setAccountOpen((o) => !o);
                    setWalletOpen(false);
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full transition hover:ring-2 hover:ring-[#D5F36A]"
                  aria-label="Account menu"
                >
                  <Avatar name={user.name} src={user.avatar} size={40} />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-60 rounded-2xl border border-[#45483C] bg-[#20231C] p-2 text-sm shadow-xl">
                    <p className="px-3 pb-2 pt-1">
                      <span className="block font-semibold">{user.name}</span>
                      <span className="block truncate text-xs text-[#B9BAAE]">
                        {user.role === "creator" ? `Creator · @${user.handle}` : "Buyer"}
                      </span>
                    </p>
                    <Link href="/settings" onClick={closeMenus} className="block rounded-xl px-3 py-2 hover:bg-[#2B2E25]">
                      Edit profile
                    </Link>
                    {user.role === "creator" && (
                      <button
                        onClick={() => {
                          const next = !viewAsBuyer;
                          setViewAsBuyer(next);
                          closeMenus();
                          router.push(next ? "/#explore" : "/dashboard");
                        }}
                        className="block w-full rounded-xl px-3 py-2 text-left hover:bg-[#2B2E25]"
                      >
                        {viewAsBuyer ? "Switch back to creator" : "View site as a buyer"}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        logOut();
                        closeMenus();
                        router.push("/");
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-[#B9BAAE] hover:bg-[#2B2E25]"
                    >
                      Log out
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Wallet */}
            {address ? (
              <div className="relative">
                <button
                  onClick={() => {
                    setWalletOpen((o) => !o);
                    setAccountOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-full border border-[#45483C] px-3 py-2 text-sm transition hover:border-[#D5F36A] sm:gap-3 sm:px-4"
                >
                  <span className="h-2 w-2 rounded-full bg-[#D5F36A]" />
                  <span className="font-mono sm:hidden">Wallet</span>
                  <span className="hidden font-mono sm:inline">{shortAddress(address)}</span>
                  <span className="hidden text-[#B9BAAE] lg:inline">{balance.toFixed(2)} USDC</span>
                </button>
                {walletOpen && (
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-2xl border border-[#45483C] bg-[#20231C] p-2 text-sm shadow-xl">
                    <p className="px-3 py-2 text-xs text-[#B9BAAE]">Balance: {balance.toFixed(2)} USDC</p>
                    <Link href="/library" onClick={closeMenus} className="block rounded-xl px-3 py-2 hover:bg-[#2B2E25]">
                      Library & history
                    </Link>
                    <button
                      onClick={() => {
                        disconnect();
                        closeMenus();
                      }}
                      className="block w-full rounded-xl px-3 py-2 text-left text-[#B9BAAE] hover:bg-[#2B2E25]"
                    >
                      Disconnect wallet
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={connect}
                disabled={connecting}
                className="rounded-full bg-[#D5F36A] px-4 py-2.5 text-sm font-semibold text-[#171914] transition hover:bg-[#e3fa91] disabled:opacity-60 sm:px-5"
              >
                {connecting ? "Connecting…" : (
                  <>
                    <span className="sm:hidden">Wallet</span>
                    <span className="hidden sm:inline">Connect wallet</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
        {mobileOpen && (
          <div className="border-t border-[#45483C]/60 px-6 py-3 md:hidden">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                className={`block rounded-xl px-3 py-3 text-base ${pathname === link.href ? "text-[#D5F36A]" : "text-[#F2F0E7]"}`}
              >
                {link.label}
              </Link>
            ))}
            {ready && !user && (
              <div className="mt-2 flex gap-2 border-t border-[#45483C]/60 pt-4">
                <Link href="/login" onClick={closeMenus} className="flex-1 rounded-full border border-[#656957] px-4 py-2.5 text-center text-sm">
                  Log in
                </Link>
                <Link href="/signup" onClick={closeMenus} className="flex-1 rounded-full bg-[#D5F36A] px-4 py-2.5 text-center text-sm font-semibold text-[#171914]">
                  Sign up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  );
}
