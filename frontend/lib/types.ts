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
  image: string; // cover picture, shown blurred until unlocked
  description: string;
  gallery?: string[]; // the paid content: behind-the-scenes photos, shown only once unlocked
  createdAt?: string; // ISO date, set for posts published in the app
  userCreated?: boolean; // true for posts a creator published (not sample data)
};

export type PurchaseStatus = "pending" | "confirmed" | "failed";

export type Purchase = {
  id: string;
  kind?: "purchase" | "tip"; // missing on older saved purchases = "purchase"
  itemId: number; // 0 for tips
  creatorHandle?: string; // set for tips: who received it
  note?: string; // optional message sent with a tip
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
  bio?: string; // short "about me" shown on the creator profile
  avatar?: string; // profile picture (data URL for now)
  verified: boolean; // creators: approved as a real person (no bots)
  emailVerified: boolean;
  createdAt: string;
};
