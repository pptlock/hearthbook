"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Edit3,
  Feather,
  ListChecks,
  Save,
  Star,
  Trash2,
} from "lucide-react";
import type { Book, BookList, BookmarkEntry, ReadingSession } from "@/db/schema";
import {
  deleteBookAction,
  toggleBookInListAction,
  updateBookRatingAction,
  updateBookStatusAction,
  updateOverallReviewAction,
} from "@/lib/actions";
import { DEFAULT_STATUSES, getStatusMeta } from "@/lib/statuses";
import { BookEditModal } from "./BookEditModal";
import { ChapterBookmarks } from "./ChapterBookmarks";
import { ReadingTimer } from "./ReadingTimer";
import { RichTextEditor } from "./RichTextEditor";

export function BookDetailClient({
  book,
  bookmarks,
  sessions,
  allLists,
  memberListIds,
}: {
  book: Book;
  bookmarks: BookmarkEntry[];
  sessions: ReadingSession[];
  allLists: BookList[];
  memberListIds: string[];
}) {
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);
  const [reviewHtml, setReviewHtml] = useState(book.overallReviewHtml || "");
  const [reviewSaved, setReviewSaved] = useState(false);
  const [customStatusInput, setCustomStatusInput] = useState("");
  const [showCustomStatus, setShowCustomStatus] = useState(false);
  const [isPending, startTransition] = useTransition();

  const statusMeta = getStatusMeta(book.status);

  const handleStatusChange = (nextStatus: string) => {
    if (nextStatus === "__custom__") {
      setShowCustomStatus(true);
      return;
    }
    setShowCustomStatus(false);
    startTransition(async () => {
      await updateBookStatusAction(book.id, nextStatus);
    });
  };

  const handleSaveCustomStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStatusInput.trim()) return;
    const slug = customStatusInput.trim().toLowerCase().replace(/\s+/g, "_");
    setShowCustomStatus(false);
    setCustomStatusInput("");
    startTransition(async () => {
      await updateBookStatusAction(book.id, slug);
    });
  };

  const handleSaveReview = () => {
    startTransition(async () => {
      await updateOverallReviewAction(book.id, reviewHtml);
      setReviewSaved(true);
      setTimeout(() => setReviewSaved(false), 2500);
    });
  };

  const handleDeleteBook = () => {
    if (!window.confirm(`Remove "${book.title}" and all its notes from your shelf?`)) {
      return;
    }
    startTransition(async () => {
      await deleteBookAction(book.id);
      router.push("/");
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#2C221E]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to My Shelf
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] hover:bg-[#F3ECE1] text-xs font-medium text-[#2C221E] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Book / Paste Cover
          </button>
          <button
            type="button"
            onClick={handleDeleteBook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] hover:bg-[#B45335]/10 hover:text-[#B45335] text-xs font-medium text-[#6E5D53] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>

      {/* Book Hero */}
      <section className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-6 flex flex-col md:flex-row gap-6">
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          title="Click to edit or paste a new cover photo"
          className="w-36 h-52 sm:w-44 sm:h-64 shrink-0 rounded-xl bg-[#EFE7DA] border border-[#E4D9C8] overflow-hidden shadow-sm mx-auto md:mx-0 group relative cursor-pointer"
        >
          {book.coverUrl ? (
            <img
              src={book.coverUrl}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full p-4 flex flex-col justify-center items-center text-center font-serif text-base font-bold text-[#2C221E]">
              {book.title}
            </div>
          )}
          <div className="absolute inset-0 bg-[#2C221E]/55 text-[#FAF6F0] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-medium p-2 text-center">
            Edit or Paste Cover
          </div>
        </button>

        <div className="flex-1 space-y-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-medium border ${statusMeta.bg} ${statusMeta.text} ${statusMeta.border}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                {statusMeta.label}
              </span>
              {book.publishedYear && (
                <span className="text-xs text-[#6E5D53]">{book.publishedYear}</span>
              )}
              {book.pageCount && (
                <span className="text-xs text-[#6E5D53]">· {book.pageCount} pages</span>
              )}
              {book.publisher && (
                <span className="text-xs text-[#6E5D53]">· {book.publisher}</span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2C221E]">
              {book.title}
            </h1>
            <p className="text-base text-[#6E5D53] mt-0.5">{book.authors}</p>
          </div>

          {book.description && (
            <p className="text-sm text-[#4D3F37] leading-relaxed line-clamp-4">
              {book.description}
            </p>
          )}

          {/* Status & Star Rating */}
          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-[#EFE7DA]">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-[#6E5D53]">Shelf:</label>
              <select
                value={
                  DEFAULT_STATUSES.some((s) => s.value === book.status)
                    ? book.status
                    : "__custom_current__"
                }
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={isPending}
                className="px-3 py-1.5 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-xs font-medium text-[#2C221E] focus:outline-none cursor-pointer"
              >
                {!DEFAULT_STATUSES.some((s) => s.value === book.status) && (
                  <option value="__custom_current__">{statusMeta.label}</option>
                )}
                {DEFAULT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
                <option value="__custom__">+ Custom Shelf...</option>
              </select>
            </div>

            {showCustomStatus && (
              <form onSubmit={handleSaveCustomStatus} className="flex items-center gap-1.5">
                <input
                  autoFocus
                  value={customStatusInput}
                  onChange={(e) => setCustomStatusInput(e.target.value)}
                  placeholder="e.g., Re-reading"
                  className="px-2.5 py-1 rounded-lg border border-[#E4D9C8] bg-[#FAF6F0] text-xs w-32"
                />
                <button
                  type="submit"
                  className="px-2.5 py-1 rounded-lg bg-[#2C221E] text-[#FAF6F0] text-xs cursor-pointer"
                >
                  Set
                </button>
              </form>
            )}

            <div className="flex items-center gap-1">
              <span className="text-xs font-medium text-[#6E5D53] mr-1">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => {
                const filled = (book.rating || 0) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await updateBookRatingAction(
                          book.id,
                          book.rating === star ? null : star
                        );
                      })
                    }
                    className="p-0.5 cursor-pointer hover:scale-110 transition-transform"
                    title={`${star} star${star > 1 ? "s" : ""}`}
                  >
                    <Star
                      className={`w-4 h-4 ${
                        filled
                          ? "fill-[#C68B33] text-[#C68B33]"
                          : "text-[#D4C4AE]"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lists Membership */}
          {allLists.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#6E5D53]">
                <ListChecks className="w-3.5 h-3.5" />
                Lists:
              </span>
              {allLists.map((list) => {
                const active = memberListIds.includes(list.id);
                return (
                  <button
                    key={list.id}
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await toggleBookInListAction(list.id, book.id);
                      })
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? "bg-[#2C221E] text-[#FAF6F0] border-[#2C221E]"
                        : "bg-[#FAF6F0] text-[#5C4B42] border-[#E4D9C8] hover:border-[#C97B4B]"
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: list.color }}
                    />
                    {list.name}
                    {active && <Check className="w-3 h-3" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Time Spent Reading */}
      <ReadingTimer bookId={book.id} sessions={sessions} />

      {/* Chapter Notes & Bookmarks */}
      <ChapterBookmarks bookId={book.id} bookmarks={bookmarks} />

      {/* Spacious Overall Review & Log */}
      <section className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#7A5C75]/15 text-[#5D4158] flex items-center justify-center">
              <Feather className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-serif text-lg font-bold text-[#2C221E]">
                Overall Review &amp; Reading Log
              </h2>
              <p className="text-xs text-[#6E5D53]">
                Spacious rich-text journal for your final thoughts, themes, and takeaways.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {reviewSaved && (
              <span className="text-xs font-medium text-[#36523E]">Saved!</span>
            )}
            <button
              type="button"
              onClick={handleSaveReview}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving..." : "Save Review"}
            </button>
          </div>
        </div>

        <RichTextEditor
          value={reviewHtml}
          onChange={setReviewHtml}
          placeholder="Write your full review, reflections, or reading log here..."
          defaultExpanded
        />
      </section>

      <BookEditModal
        book={book}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </div>
  );
}
