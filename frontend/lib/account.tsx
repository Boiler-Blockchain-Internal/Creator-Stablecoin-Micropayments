"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Account, Role } from "./types";

/*
 * AccountProvider: sign up, log in, log out, email and creator verification.
 *
 * MOCKED for now so the frontend works without a backend:
 *   - accounts are saved in this browser (localStorage)
 *   - passwords are stored as a SHA-256 hash, never as plain text
 *   - the email "code" is shown on screen instead of being emailed
 *   - creator verification is approved with a demo button
 *
 * TODO(backend): replace signUp / logIn / logOut / verifyEmail / approveCreator
 * with Supabase Auth (email + password, email verification) and a real
 * creator review step. The pages only use the functions below.
 */

type StoredAccount = Account & { passwordHash: string };

type SignUpInput = {
  name: string;
  email: string;
  password: string;
  role: Role;
  handle?: string;
  socialLink?: string;
};

type AccountContextValue = {
  user: Account | null;
  ready: boolean; // false until saved data has loaded
  viewAsBuyer: boolean;
  setViewAsBuyer: (value: boolean) => void;
  signUp: (input: SignUpInput) => Promise<Account>;
  logIn: (email: string, password: string) => Promise<Account>;
  logOut: () => void;
  sendEmailCode: () => string;
  verifyEmail: (code: string) => boolean;
  approveCreator: () => void;
  findCreator: (handle: string) => Account | null;
  updateProfile: (patch: Pick<Account, "name"> & Partial<Pick<Account, "bio" | "avatar" | "socialLink">>) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

const STORAGE_KEY = "creator-support-accounts-v1";

async function hashPassword(password: string) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function makeHandle(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 24);
}

function publicAccount(a: StoredAccount): Account {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, ...rest } = a;
  return rest;
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<StoredAccount[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [viewAsBuyer, setViewAsBuyer] = useState(false);
  const [emailCode, setEmailCode] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        setAccounts(data.accounts ?? []);
        setSessionId(data.sessionId ?? null);
        setViewAsBuyer(Boolean(data.viewAsBuyer));
      }
    } catch {
      // storage blocked or corrupted: start fresh
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ accounts, sessionId, viewAsBuyer })
      );
    } catch {
      // ignore
    }
  }, [accounts, sessionId, viewAsBuyer, ready]);

  const current = accounts.find((a) => a.id === sessionId) ?? null;
  const user = current ? publicAccount(current) : null;

  const updateCurrent = useCallback(
    (patch: Partial<StoredAccount>) => {
      setAccounts((prev) =>
        prev.map((a) => (a.id === sessionId ? { ...a, ...patch } : a))
      );
    },
    [sessionId]
  );

  const signUp = useCallback(
    async (input: SignUpInput) => {
      const email = input.email.trim().toLowerCase();
      if (accounts.some((a) => a.email === email)) {
        throw new Error("An account with this email already exists. Try logging in.");
      }
      const handle = makeHandle(input.handle || input.name);
      if (input.role === "creator") {
        if (!handle) throw new Error("Pick a username with letters or numbers.");
        if (accounts.some((a) => a.handle === handle)) {
          throw new Error("That username is taken. Try another one.");
        }
      }
      const account: StoredAccount = {
        id: crypto.randomUUID(),
        name: input.name.trim(),
        email,
        handle,
        role: input.role,
        socialLink: input.socialLink?.trim() || undefined,
        verified: false,
        emailVerified: false,
        createdAt: new Date().toISOString(),
        passwordHash: await hashPassword(input.password),
      };
      setAccounts((prev) => [...prev, account]);
      setSessionId(account.id);
      setViewAsBuyer(false);
      return publicAccount(account);
    },
    [accounts]
  );

  const logIn = useCallback(
    async (email: string, password: string) => {
      const found = accounts.find((a) => a.email === email.trim().toLowerCase());
      if (!found || found.passwordHash !== (await hashPassword(password))) {
        throw new Error("Email or password is incorrect.");
      }
      setSessionId(found.id);
      setViewAsBuyer(false);
      return publicAccount(found);
    },
    [accounts]
  );

  const logOut = useCallback(() => {
    setSessionId(null);
    setViewAsBuyer(false);
  }, []);

  // TODO(backend): send this code by email instead of returning it.
  const sendEmailCode = useCallback(() => {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setEmailCode(code);
    return code;
  }, []);

  const verifyEmail = useCallback(
    (code: string) => {
      if (!emailCode || code.trim() !== emailCode) return false;
      updateCurrent({ emailVerified: true });
      setEmailCode(null);
      return true;
    },
    [emailCode, updateCurrent]
  );

  // TODO(backend): a real review of the creator's social account.
  const approveCreator = useCallback(() => {
    updateCurrent({ verified: true });
  }, [updateCurrent]);

  // TODO(backend): save to a Supabase "profiles" table.
  const updateProfile = useCallback(
    (patch: Pick<Account, "name"> & Partial<Pick<Account, "bio" | "avatar" | "socialLink">>) => {
      updateCurrent({
        name: patch.name.trim(),
        bio: patch.bio?.trim() || undefined,
        avatar: patch.avatar || undefined,
        socialLink: patch.socialLink?.trim() || undefined,
      });
    },
    [updateCurrent]
  );

  const findCreator = useCallback(
    (handle: string) => {
      const found = accounts.find((a) => a.role === "creator" && a.handle === handle);
      return found ? publicAccount(found) : null;
    },
    [accounts]
  );

  return (
    <AccountContext.Provider
      value={{
        user,
        ready,
        viewAsBuyer: user?.role === "creator" ? viewAsBuyer : false,
        setViewAsBuyer,
        signUp,
        logIn,
        logOut,
        sendEmailCode,
        verifyEmail,
        approveCreator,
        findCreator,
        updateProfile,
      }}
    >
      {children}
    </AccountContext.Provider>
  );
}

// True when the signed-in creator made this post (and isn't viewing as a buyer).
export function useIsMine(item: { userCreated?: boolean; creatorHandle: string } | null) {
  const { user, viewAsBuyer } = useAccount();
  return Boolean(
    item && user && !viewAsBuyer && user.role === "creator" && item.userCreated && item.creatorHandle === user.handle
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount must be used inside <AccountProvider>");
  return ctx;
}
