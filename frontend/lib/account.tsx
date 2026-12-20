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
import { content as sampleContent } from "./mockData";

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
 * creator review step, and updateProfile with an update to a "profiles"
 * table. The pages only use the functions below.
 */

type StoredAccount = Account & { passwordHash: string };

export type ProfileInput = {
  name: string;
  avatar?: string;
  // Creators only:
  handle?: string;
  bio?: string;
  socialLink?: string;
};

export const MAX_BIO_LENGTH = 280;

// Handles used by the sample posts, so nobody can take them.
const SAMPLE_HANDLES = new Set(sampleContent.map((p) => p.creatorHandle));

export function isValidSocialLink(link: string) {
  return /^https?:\/\/\S+\.\S+/.test(link.trim());
}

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
  updateProfile: (input: ProfileInput) => Account;
  findCreator: (handle: string) => Account | null;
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
        if (SAMPLE_HANDLES.has(handle) || accounts.some((a) => a.handle === handle)) {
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

  // Throws an Error with a message to show the user if something is invalid.
  const updateProfile = useCallback(
    (input: ProfileInput) => {
      if (!current) throw new Error("Log in to edit your profile.");
      const name = input.name.trim();
      if (!name) throw new Error("Enter your name.");
      if (name.length > 60) throw new Error("Keep your name under 60 characters.");

      const patch: Partial<StoredAccount> = { name, avatar: input.avatar || undefined };

      if (current.role === "creator") {
        const handle = makeHandle(input.handle ?? "");
        if (!handle) throw new Error("Pick a username with letters or numbers.");
        if (
          handle !== current.handle &&
          (SAMPLE_HANDLES.has(handle) || accounts.some((a) => a.id !== current.id && a.handle === handle))
        ) {
          throw new Error("That username is taken. Try another one.");
        }

        const bio = (input.bio ?? "").trim();
        if (bio.length > MAX_BIO_LENGTH) {
          throw new Error(`Keep your bio under ${MAX_BIO_LENGTH} characters.`);
        }

        const socialLink = (input.socialLink ?? "").trim();
        if (!isValidSocialLink(socialLink)) {
          throw new Error("Add a link to your Instagram, TikTok or portfolio so we can verify you.");
        }

        patch.handle = handle;
        patch.bio = bio || undefined;
        patch.socialLink = socialLink;
        // A new social link has to be checked again (no swapping in a
        // different account after being approved).
        if (socialLink !== current.socialLink) patch.verified = false;
      }

      updateCurrent(patch);
      return publicAccount({ ...current, ...patch });
    },
    [accounts, current, updateCurrent]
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
        updateProfile,
        findCreator,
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
