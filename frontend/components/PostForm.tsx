"use client";

import { useState, type FormEvent } from "react";
import type { Category, ContentItem } from "@/lib/types";
import type { PostInput } from "@/lib/content";
import { categories, formatPrice } from "@/lib/mockData";
import { readImage } from "@/lib/images";
import { Field, accentButton, inputClass } from "./ui";

/*
 * The publish / edit form from the planning doc (Creator > Publishes Content):
 * describe the content, choose free or a coin price, add pictures.
 *
 * Content types V1 are pictures (behind the scenes):
 *   - the cover picture is the preview everyone sees (blurred until unlocked)
 *   - the photos inside are the content buyers unlock
 */

type Props = {
  initial?: ContentItem;
  creatorName: string;
  submitLabel: string;
  onSubmit: (input: PostInput) => void;
};

const MIN_PRICE = 0.5;
const MAX_PRICE = 100;
const MAX_GALLERY = 4; // keeps posts small enough to save in the browser for now

export default function PostForm({ initial, creatorName, submitLabel, onSubmit }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "Photography");
  const [label, setLabel] = useState(initial?.label ?? "");
  const [isPaid, setIsPaid] = useState((initial?.price ?? 1) > 0);
  const [price, setPrice] = useState(String(initial && initial.price > 0 ? initial.price : 2));
  const [image, setImage] = useState(initial?.image ?? "");
  const [gallery, setGallery] = useState<string[]>(initial?.gallery ?? []);
  const [imageError, setImageError] = useState("");
  const [galleryError, setGalleryError] = useState("");
  const [loadingImage, setLoadingImage] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const priceNumber = Number(price);
  const errors = {
    title: !title.trim() ? "Give your post a title." : title.length > 80 ? "Keep the title under 80 characters." : "",
    description: !description.trim() ? "Tell buyers what they'll get." : "",
    price:
      isPaid && (!Number.isFinite(priceNumber) || priceNumber < MIN_PRICE || priceNumber > MAX_PRICE)
        ? `Pick a price between ${MIN_PRICE} and ${MAX_PRICE} USDC.`
        : "",
    image: !image ? "Add a cover picture so your post stands out." : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);
  const finalPrice = isPaid ? Math.round(priceNumber * 100) / 100 : 0;

  async function handleCover(file: File | undefined) {
    if (!file) return;
    setImageError("");
    setLoadingImage(true);
    try {
      setImage(await readImage(file, 1400));
    } catch (e) {
      setImageError(e instanceof Error ? e.message : "Couldn't use that picture.");
    } finally {
      setLoadingImage(false);
    }
  }

  async function handleGallery(files: FileList | null) {
    if (!files || files.length === 0) return;
    setGalleryError("");
    const room = MAX_GALLERY - gallery.length;
    const picked = Array.from(files).slice(0, room);
    if (files.length > room) setGalleryError(`You can add up to ${MAX_GALLERY} photos per post for now.`);
    setLoadingImage(true);
    try {
      const done = await Promise.all(picked.map((f) => readImage(f, 1000, 0.78)));
      setGallery((prev) => [...prev, ...done].slice(0, MAX_GALLERY));
    } catch (e) {
      setGalleryError(e instanceof Error ? e.message : "Couldn't use one of those pictures.");
    } finally {
      setLoadingImage(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (hasErrors) return;
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      label: (label.trim() || category).toUpperCase().slice(0, 24),
      price: finalPrice,
      image,
      gallery,
    });
  }

  const show = (key: keyof typeof errors) => (submitted ? errors[key] : "");

  return (
    <form onSubmit={handleSubmit} className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]" noValidate>
      <div className="space-y-6">
        <Field label="Title" error={show("title")}>
          <input className={inputClass} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Frames from my trip" maxLength={90} />
        </Field>

        <Field label="Description" hint="What's inside, and why it's worth it." error={show("description")}>
          <textarea className={`${inputClass} min-h-32 resize-y`} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Twelve photos from a month of slow travel, with notes on each shot." maxLength={600} />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Category">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {categories.filter((c) => c !== "All work").map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Type of post" hint="Optional, e.g. Photo essay, Tutorial">
            <input className={inputClass} value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Behind the scenes" maxLength={24} />
          </Field>
        </div>

        <Field label="Cover picture" hint="The preview everyone sees. Paid posts show it blurred until someone buys." error={imageError || show("image")}>
          <div className="flex flex-wrap items-center gap-3">
            <label className="cursor-pointer rounded-full border border-[#171914] px-5 py-2.5 text-sm font-semibold hover:bg-[#171914] hover:text-[#F2F0E7]">
              {loadingImage ? "Processing…" : image ? "Change cover" : "Upload a cover"}
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => handleCover(e.target.files?.[0])} />
            </label>
            {image && (
              <button type="button" onClick={() => setImage("")} className="text-sm text-[#747566] underline underline-offset-4">
                Remove
              </button>
            )}
          </div>
        </Field>

        <Field
          label={`Photos inside this post (${gallery.length}/${MAX_GALLERY})`}
          hint={isPaid ? "Behind-the-scenes photos buyers unlock after paying. Optional." : "Extra behind-the-scenes photos. Optional."}
          error={galleryError}
        >
          <div className="space-y-3">
            {gallery.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {gallery.map((src, i) => (
                  <div key={i} className="relative aspect-square overflow-hidden bg-[#E4E1D5]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setGallery((prev) => prev.filter((_, j) => j !== i))}
                      aria-label={`Remove photo ${i + 1}`}
                      className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#171914]/80 text-xs text-white"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            {gallery.length < MAX_GALLERY && (
              <label className="inline-block cursor-pointer rounded-full border border-[#D7D6CA] px-5 py-2.5 text-sm font-semibold hover:border-[#171914]">
                + Add photos
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { handleGallery(e.target.files); e.target.value = ""; }} />
              </label>
            )}
          </div>
        </Field>

        <div>
          <span className="text-sm font-semibold">Price</span>
          <div className="mt-2 flex gap-2">
            {([["Free", false], ["Paid", true]] as const).map(([name, paid]) => (
              <button
                key={name}
                type="button"
                onClick={() => setIsPaid(paid)}
                className={`rounded-full px-5 py-2.5 text-sm transition ${
                  isPaid === paid ? "bg-[#171914] text-[#F2F0E7]" : "border border-[#D7D6CA] hover:border-[#171914]"
                }`}
              >
                {name}
              </button>
            ))}
          </div>
          {isPaid && (
            <div className="mt-4 max-w-xs">
              <Field label="Price in USDC" hint="1 USDC is about $1." error={show("price")}>
                <div className="relative">
                  <input className={`${inputClass} pr-16`} type="number" inputMode="decimal" min={MIN_PRICE} max={MAX_PRICE} step="0.5" value={price} onChange={(e) => setPrice(e.target.value)} />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-[#747566]">USDC</span>
                </div>
              </Field>
            </div>
          )}
        </div>

        <button type="submit" className={accentButton} disabled={loadingImage}>
          {submitLabel}
        </button>
        {submitted && hasErrors && (
          <p className="text-sm text-[#A23B2A]">Fix the highlighted fields first.</p>
        )}
      </div>

      {/* Live preview, the way buyers will see the card */}
      <aside className="lg:sticky lg:top-8 lg:self-start">
        <p className="text-xs uppercase tracking-widest text-[#747566]">Preview</p>
        <div className="relative mt-3 aspect-[4/3] overflow-hidden bg-[#E4E1D5]">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#858576]">Your cover shows here</div>
          )}
          <span className="absolute left-4 top-4 bg-[#F2F0E7] px-3 py-1.5 text-[10px] font-semibold tracking-[0.15em]">
            {(label.trim() || category).toUpperCase().slice(0, 24)}
          </span>
          <span className="absolute bottom-4 right-4 rounded-full bg-[#D5F36A] px-3 py-2 text-sm font-semibold">
            {formatPrice(Number.isFinite(finalPrice) ? finalPrice : 0)}
          </span>
        </div>
        <p className="mt-4 text-xs text-[#747566]">
          {category}
          {gallery.length > 0 && ` · ${gallery.length} photo${gallery.length === 1 ? "" : "s"} inside`}
        </p>
        <h3 className="mt-2 text-xl font-medium tracking-tight">{title || "Your title"}</h3>
        <p className="mt-1 text-sm text-[#747566]">by {creatorName}</p>
      </aside>
    </form>
  );
}
