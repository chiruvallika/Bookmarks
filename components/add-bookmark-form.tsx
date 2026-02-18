"use client";

import { useState } from "react";
import { Plus, Link2, Type } from "lucide-react";
import type { InsertBookmark } from "@/lib/types";

interface AddBookmarkFormProps {
  onAdd: (bookmark: InsertBookmark) => Promise<void>;
}

export function AddBookmarkForm({ onAdd }: AddBookmarkFormProps) {
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    text: string;
    type: "success" | "error";
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedUrl = url.trim();

    if (!trimmedTitle || !trimmedUrl) {
      setMessage({ text: "Please enter both a title and URL.", type: "error" });
      return;
    }

    let finalUrl = trimmedUrl;
    if (!/^https?:\/\//i.test(finalUrl)) {
      finalUrl = "https://" + finalUrl;
    }

    try {
      new URL(finalUrl);
    } catch {
      setMessage({ text: "Please enter a valid URL.", type: "error" });
      return;
    }

    setSubmitting(true);
    setMessage(null);
    try {
      await onAdd({ title: trimmedTitle, url: finalUrl });
      setTitle("");
      setUrl("");
      setMessage({ text: "Bookmark added!", type: "success" });
      setTimeout(() => setMessage(null), 2000);
    } catch (err: any) {
      setMessage({
        text: err.message || "Failed to add bookmark.",
        type: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-lg border bg-[var(--card)] p-4">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1">
          <Type className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-fg)]" />
          <input
            type="text"
            placeholder="Bookmark title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border bg-transparent pl-9 pr-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
          />
        </div>
        <div className="relative flex-1">
          <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-fg)]" />
          <input
            type="text"
            placeholder="https://example.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="w-full rounded-md border bg-transparent pl-9 pr-3 h-10 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[var(--primary)] text-[var(--primary-fg)] px-4 h-10 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50 shrink-0"
        >
          <Plus className="h-4 w-4" />
          {submitting ? "Adding..." : "Add"}
        </button>
      </form>
      {message && (
        <p
          className={`mt-2 text-xs ${message.type === "error" ? "text-[var(--destructive)]" : "text-green-600 dark:text-green-400"}`}
        >
          {message.text}
        </p>
      )}
    </div>
  );
}
