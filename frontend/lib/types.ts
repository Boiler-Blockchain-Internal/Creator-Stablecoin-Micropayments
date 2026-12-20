// Shared types. When the backend team sets up Supabase, these should match
// the table columns so the frontend can swap mock data for real queries.

export type Category = "Photography" | "Writing" | "Design";

export type ContentItem = {
  id: number;
  title: string;
  creator: string;
  creatorHandle: string;
  category: Category;
  price: number; // in USDC (0 = free)
  label: string;
  image: string;
  description: string;
  createdAt?: string; // ISO date, set for posts published in the app
  userCreated?: boolean; // true for posts a creator published (not sample data)
};

export type PurchaseStatus = "pending" | "confirmed" | "failed";

export type Purchase = {
  id: string;
  itemId: number;
  amount: number;
  txHash: string;
  status: PurchaseStatus;
  createdAt: string; // ISO date
};

export type Role = "buyer" | "creator";

// A signed-up user, without the password.
export type Account = {
  id: string;
  name: string;
  email: string;
  handle: string; // used in /creator/<handle>
  role: Role;
  socialLink?: string; // creators: Instagram / TikTok / portfolio link for verification
  bio?: string; // creators: short "about me" shown on their profile
  avatar?: string; // profile picture (data URL for now, a Storage URL later)
  verified: boolean; // creators: approved as a real person (no bots)
  emailVerified: boolean;
  createdAt: string;
};
