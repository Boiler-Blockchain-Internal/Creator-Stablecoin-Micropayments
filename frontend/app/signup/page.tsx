"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Role } from "@/lib/types";
import { makeHandle, useAccount } from "@/lib/account";
import { shortAddress, useWallet } from "@/lib/wallet";
import { Field, PageShell, inputClass, primaryButton } from "@/components/ui";

// Sign up for buyers and creators (planning doc: Log in / Sign Up).
export default function SignUpPage() {
  const router = useRouter();
  const { user, signUp, sendEmailCode, verifyEmail } = useAccount();
  const { address, connecting, connect } = useWallet();
  const [role, setRole] = useState<Role>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [handle, setHandle] = useState("");
  const [socialLink, setSocialLink] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState<"form" | "verify" | "wallet">("form");
  const [demoCode, setDemoCode] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");

  const suggestedHandle = makeHandle(handle || name);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!name.trim()) return setError("Enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    if (password !== confirm) return setError("The passwords don't match.");
    if (role === "creator" && !/^https?:\/\/\S+\.\S+/.test(socialLink.trim())) {
      return setError("Add a link to your Instagram, TikTok or portfolio so we can verify you.");
    }
    setBusy(true);
    try {
      await signUp({ name, email, password, role, handle: suggestedHandle, socialLink });
      setDemoCode(sendEmailCode());
      setStep("verify");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  function handleVerify(e: FormEvent) {
    e.preventDefault();
    if (!verifyEmail(code)) return setCodeError("That code doesn't match. Check it and try again.");
    setStep("wallet");
  }

  function finish() {
    router.push(role === "creator" ? "/dashboard" : "/#explore");
  }

  if (step === "wallet") {
    return (
      <PageShell eyebrow="Last step" title="Connect your wallet" narrow>
        <p className="mt-4 text-sm leading-6 text-[#45483C]">
          {role === "creator"
            ? "Your wallet is where you receive USDC when people buy your posts or tip you."
            : "Your wallet holds the USDC you use to unlock posts and tip creators."}
        </p>
        <div className="mt-8 rounded-3xl border border-[#D7D6CA] p-6">
          {address ? (
            <p className="text-sm">
              <span className="font-semibold">✓ Wallet connected</span>
              <span className="ml-2 font-mono text-[#747566]">{shortAddress(address)}</span>
            </p>
          ) : (
            <button onClick={connect} disabled={connecting} className={primaryButton}>
              {connecting ? "Connecting…" : "Connect wallet"}
            </button>
          )}
          <p className="mt-3 text-xs text-[#858576]">Demo mode: this creates a test wallet with 25 test USDC.</p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button onClick={finish} className={primaryButton} disabled={!address}>
            {role === "creator" ? "Go to my dashboard" : "Start exploring"}
          </button>
          {!address && (
            <button onClick={finish} className="text-sm underline underline-offset-4">Skip for now</button>
          )}
        </div>
      </PageShell>
    );
  }

  if (step === "verify") {
    return (
      <PageShell eyebrow="Almost done" title="Check your email" narrow>
        <p className="mt-4 text-sm leading-6 text-[#45483C]">
          We sent a 6-digit code to <strong>{email.trim().toLowerCase()}</strong>. Enter it below to verify your email.
        </p>
        <p className="mt-3 rounded-2xl bg-[#E4E1D5] px-4 py-3 text-sm">
          Demo mode: no email is sent yet. Your code is <strong className="font-mono">{demoCode}</strong>
        </p>
        <form onSubmit={handleVerify} className="mt-8 space-y-5">
          <Field label="Verification code" error={codeError}>
            <input className={`${inputClass} font-mono tracking-[0.3em]`} inputMode="numeric" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} placeholder="000000" />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className={primaryButton}>Verify email</button>
            <button type="button" onClick={() => setDemoCode(sendEmailCode())} className="text-sm underline underline-offset-4">
              Send a new code
            </button>
          </div>
        </form>
      </PageShell>
    );
  }

  if (user) {
    return (
      <PageShell eyebrow="Account" title="You're already signed in" narrow>
        <p className="mt-4 text-sm text-[#45483C]">Signed in as {user.name}. Log out from the menu to make a new account.</p>
        <Link href="/" className={`${primaryButton} mt-6 inline-block`}>Back to explore</Link>
      </PageShell>
    );
  }

  return (
    <PageShell eyebrow="Join" title="Create your account" narrow>
      <div className="mt-8 grid grid-cols-2 gap-2 rounded-full border border-[#D7D6CA] p-1">
        {([["buyer", "I want to support creators"], ["creator", "I'm a creator"]] as const).map(([value, text]) => (
          <button
            key={value}
            type="button"
            onClick={() => setRole(value)}
            className={`rounded-full px-4 py-2.5 text-sm transition ${role === value ? "bg-[#171914] text-[#F2F0E7]" : "hover:bg-[#E4E1D5]"}`}
          >
            {text}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <Field label="Name">
          <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </Field>
        <Field label="Email">
          <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Password" hint="At least 8 characters">
            <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
          </Field>
          <Field label="Confirm password">
            <input className={inputClass} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
          </Field>
        </div>

        {role === "creator" && (
          <>
            <Field label="Username" hint={`Your page will be /creator/${suggestedHandle || "yourname"}`}>
              <input className={inputClass} value={handle} onChange={(e) => setHandle(e.target.value)} placeholder={makeHandle(name) || "yourname"} />
            </Field>
            <Field label="Social media link" hint="Instagram, TikTok or portfolio. We use it to check you're a real creator, not a bot.">
              <input className={inputClass} type="url" value={socialLink} onChange={(e) => setSocialLink(e.target.value)} placeholder="https://instagram.com/yourname" />
            </Field>
          </>
        )}

        {error && <p className="text-sm text-[#A23B2A]">{error}</p>}

        <button type="submit" className={`${primaryButton} w-full`} disabled={busy}>
          {busy ? "Creating account…" : role === "creator" ? "Create creator account" : "Create account"}
        </button>
        <p className="text-center text-sm text-[#747566]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-[#171914] underline underline-offset-4">Log in</Link>
        </p>
      </form>
    </PageShell>
  );
}
