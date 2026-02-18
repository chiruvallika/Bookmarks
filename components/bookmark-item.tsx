"use client";

import { Trash2, ExternalLink, Globe } from "lucide-react";
import { useState } from "react";
import type { Bookmark } from "@/lib/types";

interface BookmarkItemProps {
  bookmark: Bookmark;
  onDelete: (id: string) => Promise<void>;
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).hostname;
    return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
  } catch {
    return "";
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return url;
  }
}

export function BookmarkItem({ bookmark, onDelete }: BookmarkItemProps) {
  const [deleting, setDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const faviconUrl = getFaviconUrl(bookmark.url);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await onDelete(bookmark.id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <div className="rounded-lg border bg-[var(--card)] p-4 hover:bg-[var(--muted)] transition-colors group">
      <div className="flex items-start gap-3">
        <div className="shrink-0 mt-0.5 w-8 h-8 rounded-md bg-[var(--muted)] flex items-center justify-center">
          {faviconUrl && !imgError ? (
            <img
              src={faviconUrl}
              alt=""
              className="w-4 h-4"
              onError={() => setImgError(true)}
            />
          ) : (
            <Globe className="w-4 h-4 text-[var(--muted-fg)]" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-sm hover:underline inline-flex items-center gap-1.5 max-w-full"
          >
            <span className="truncate">{bookmark.title}</span>
            <ExternalLink className="h-3 w-3 shrink-0 text-[var(--muted-fg)]" />
          </a>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-[var(--muted-fg)] truncate">
              {getDomain(bookmark.url)}
            </span>
            <span className="text-xs text-[var(--muted-fg)]">
              {formatDate(bookmark.created_at)}
            </span>
          </div>
        </div>

        <button
          onClick={handleDelete}
          disabled={deleting}
          className="shrink-0 inline-flex items-center justify-center rounded-md h-9 w-9 text-[var(--muted-fg)] hover:text-[var(--destructive)] hover:bg-[var(--muted)] transition-colors opacity-0 group-hover:opacity-100"
          style={{ visibility: "visible" }}
          aria-label="Delete bookmark"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
