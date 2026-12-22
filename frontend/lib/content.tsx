"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Category, ContentItem } from "./types";
import { content as sampleContent } from "./mockData";

/*
 * ContentProvider: every post on the site, the six samples plus the ones
 * creators publish with the publish form.
 *
 * MOCKED for now: published posts (and their images) are saved in this
 * browser only, so other people don't see them yet.
 *
 * TODO(backend): load posts from a Supabase "content" table and upload images
 * to Supabase Storage in addPost / updatePost / deletePost.
 */

export type PostInput = {
  title: string;
  description: string;
  category: Category;
  label: string;
  price: number;
  image: string;
  gallery: string[];
};

type ContentContextValue = {
  posts: ContentItem[];
  getPost: (id: number) => ContentItem | undefined;
  addPost: (input: PostInput, creator: { name: string; handle: string }) => ContentItem;
  updatePost: (id: number, input: PostInput) => void;
  deletePost: (id: number) => void;
  renameCreator: (handle: string, name: string) => void;
  storageFull: boolean; // true when the browser ran out of room to save posts
};

const ContentContext = createContext<ContentContextValue | null>(null);

const STORAGE_KEY = "creator-support-posts-v1";

export function ContentProvider({ children }: { children: ReactNode }) {
  const [userPosts, setUserPosts] = useState<ContentItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [storageFull, setStorageFull] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setUserPosts(JSON.parse(saved));
    } catch {
      // storage blocked or corrupted: start fresh
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userPosts));
      setStorageFull(false);
    } catch {
      // usually means the browser storage is full (large images)
      setStorageFull(true);
    }
  }, [userPosts, loaded]);

  // Newest published posts first, then the samples.
  const posts = [...userPosts, ...sampleContent];

  const getPost = useCallback(
    (id: number) => [...userPosts, ...sampleContent].find((p) => p.id === id),
    [userPosts]
  );

  const addPost = useCallback(
    (input: PostInput, creator: { name: string; handle: string }) => {
      const post: ContentItem = {
        ...input,
        id: Date.now(),
        creator: creator.name,
        creatorHandle: creator.handle,
        createdAt: new Date().toISOString(),
        userCreated: true,
      };
      setUserPosts((prev) => [post, ...prev]);
      return post;
    },
    []
  );

  const updatePost = useCallback((id: number, input: PostInput) => {
    setUserPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...input } : p)));
  }, []);

  const deletePost = useCallback((id: number) => {
    setUserPosts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Keeps the creator name on posts in step when they edit their profile.
  const renameCreator = useCallback((handle: string, name: string) => {
    setUserPosts((prev) => prev.map((p) => (p.creatorHandle === handle ? { ...p, creator: name } : p)));
  }, []);

  return (
    <ContentContext.Provider value={{ posts, getPost, addPost, updatePost, deletePost, renameCreator, storageFull }}>
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error("useContent must be used inside <ContentProvider>");
  return ctx;
}
