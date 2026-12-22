"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@/lib/wallet";
import { useAccount } from "@/lib/account";

/*
 * Tip a creator directly, without buying a post
 * (planning doc: Buyer > Purchasing > Tipping).
 */

const PRESETS = [1, 3, 5];
const MAX_TIP = 100;

type Props = {
  creatorName: string;
  creatorHandle: string;
  variant?: "light" | "dark";
};

export default function TipButton({ creatorName, creatorHandle, variant = "light" }: Props) {
  const [open, setOpen] = useState(false);
  const { user, viewAsBuyer } = useAccount();

  // Creators can't tip themselves.
  if (user?.role === "creator" && !viewAsBuyer && user.handle === creatorHandle) return null;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className={
          variant === "dark"
            ? "rounded-full bg-[#D5F36A] px-5 py-2.5 text-sm font-semibold text-[#171914] transition hover:bg-[#e3fa91]"
            : "rounded-full border border-[#171914] px-5 py-2.5 text-sm font-semibold transition hover:bg-[#171914] hover:text-[#F2F0E7]"
        }
      >
        Tip {creatorName.split(" ")[0]}
      </button>
      {open && <TipModal creatorName={creatorName} creatorHandle={creatorHandle} onClose={() => setOpen(false)} />}
    </>
  );
}

function TipModal({ creatorName, creatorHandle, onClose }: { creatorName: string; creatorHandle: string; onClose: () => void }) {
  const { address, balance, connecting, connect, tip } = useWallet();
  const [amount, setAmount] = useState("3");
  const [note, setNote] = useState("");
  const [step, setStep] = useState<"form" | "sending" | "done">("form");
  const [error, setError] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const value = Math.round(Number(amount) * 100) / 100;
  const valid = Number.isFinite(value) && value > 0 && value <= MAX_TIP;

  async function send() {
    setError("");
    if (!valid) return setError(`Pick an amount between 0.01 and ${MAX_TIP} USDC.`);
    setStep("sending");
    try {
      await tip(creatorHandle, value, note);
      setStep("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The tip didn't go through.");
      setStep("form");
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tip-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#F2F0E7] p-6 text-[#171914] shadow-2xl sm:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.15em] text-[#68705A]">SUPPORT DIRECTLY</p>
            <h2 id="tip-title" className="mt-2 text-2xl font-medium tracking-tight">Tip {creatorName}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E4E1D5] text-lg">×</button>
        </div>

        {step === "done" ? (
          <div className="mt-6">
            <p className="text-lg font-semibold">✓ Sent {value.toFixed(2)} USDC. Thank you!</p>
            <p className="mt-2 text-sm text-[#747566]">The tip shows up in your library under Transactions.</p>
            <button onClick={onClose} className="mt-6 w-full rounded-full bg-[#171914] px-5 py-3 text-sm font-semibold text-[#F2F0E7]">Done</button>
          </div>
        ) : (
          <>
            <p className="mt-3 text-sm text-[#45483C]">Send a small thank-you in USDC. 100% goes to the creator.</p>
            <div className="mt-5 flex gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setAmount(String(p))}
                  className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                    Number(amount) === p ? "bg-[#171914] text-[#F2F0E7]" : "border border-[#D7D6CA] hover:border-[#171914]"
                  }`}
                >
                  {p} USDC
                </button>
              ))}
            </div>
            <label className="mt-4 block">
              <span className="text-sm font-semibold">Or enter an amount</span>
              <div className="relative mt-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min={0.01}
                  max={MAX_TIP}
                  step="0.5"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-2xl border border-[#D7D6CA] bg-white px-4 py-3 pr-16 text-sm outline-none focus:border-[#171914]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#747566]">USDC</span>
              </div>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold">Message (optional)</span>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={120}
                placeholder="Love your work!"
                className="mt-2 w-full rounded-2xl border border-[#D7D6CA] bg-white px-4 py-3 text-sm outline-none focus:border-[#171914]"
              />
            </label>

            {error && <p className="mt-4 text-sm text-[#A23B2A]">{error}</p>}

            {!address ? (
              <button onClick={connect} disabled={connecting} className="mt-6 w-full rounded-full bg-[#171914] px-5 py-3 text-sm font-semibold text-[#F2F0E7] disabled:opacity-60">
                {connecting ? "Connecting…" : "Connect wallet to tip"}
              </button>
            ) : (
              <>
                <p className="mt-5 flex justify-between text-sm">
                  <span className="text-[#747566]">Your balance</span>
                  <span>{balance.toFixed(2)} USDC</span>
                </p>
                <button
                  onClick={send}
                  disabled={step === "sending"}
                  className="mt-4 flex w-full items-center justify-center gap-3 rounded-full bg-[#D5F36A] px-5 py-3 text-sm font-semibold transition hover:bg-[#e3fa91] disabled:opacity-70"
                >
                  {step === "sending" && <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#171914] border-t-transparent" />}
                  {step === "sending" ? "Sending tip…" : `Send ${valid ? value.toFixed(2) : "0.00"} USDC`}
                </button>
              </>
            )}
            <p className="mt-3 text-center text-xs text-[#858576]">Testnet demo · no real money moves</p>
          </>
        )}
      </div>
    </div>
  );
}
