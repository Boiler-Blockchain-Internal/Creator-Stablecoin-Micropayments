"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useAccount } from "@/lib/account";
import { Field, PageShell, inputClass, primaryButton } from "@/components/ui";

export default function LogInPage() {
  const router = useRouter();
  const { user, logIn } = useAccount();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) return setError("Enter your email and password.");
    setBusy(true);
    try {
      const account = await logIn(email, password);
      router.push(account.role === "creator" ? "/dashboard" : "/#explore");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  if (user) {
    return (
      <PageShell eyebrow="Account" title={`Hi, ${user.name.split(" ")[0]}`} narrow>
        <p className="mt-4 text-sm text-[#45483C]">You're already logged in.</p>
        <Link href={user.role === "creator" ? "/dashboard" : "/"} className={`${primaryButton} mt-6 inline-block`}>
          {user.role === "creator" ? "Go to dashboard" : "Back to explore"}
        </Link>
      </PageShell>
    );
  }

  return (
    <PageShell eyebrow="Welcome back" title="Log in" narrow>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
        <Field label="Email">
          <input className={inputClass} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </Field>
        <Field label="Password">
          <input className={inputClass} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </Field>
        {error && <p className="text-sm text-[#A23B2A]">{error}</p>}
        <button type="submit" className={`${primaryButton} w-full`} disabled={busy}>
          {busy ? "Logging in…" : "Log in"}
        </button>
        <p className="text-center text-sm text-[#747566]">
          New here?{" "}
          <Link href="/signup" className="font-semibold text-[#171914] underline underline-offset-4">Create an account</Link>
        </p>
        <p className="text-center text-xs text-[#858576]">Demo mode: accounts are saved in this browser only.</p>
      </form>
    </PageShell>
  );
}
