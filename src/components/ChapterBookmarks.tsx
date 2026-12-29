"use client";

import { useState, useTransition } from "react";
import { Bookmark, Edit3, Plus, Save, Trash2, X } from "lucide-react";
import type { BookmarkEntry } from "@/db/schema";
import {
  addBookmarkAction,
  deleteBookmarkAction,
  updateBookmarkAction,
} from "@/lib/actions";
import { RichTextEditor } from "./RichTextEditor";

export function ChapterBookmarks({
  bookId,
  bookmarks,
}: {
  bookId: string;
  bookmarks: BookmarkEntry[];
}) {
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [chapterLabel, setChapterLabel] = useState("");
  const [pageNumber, setPageNumber] = useState("");
  const [quote, setQuote] = useState("");
  const [noteHtml, setNoteHtml] = useState("");
  const [isPending, startTransition] = useTransition();

  const resetForm = () => {
    setEditingId(null);
    setChapterLabel("");
    setPageNumber("");
    setQuote("");
    setNoteHtml("");
    setComposerOpen(false);
  };

  const startEdit = (b: BookmarkEntry) => {
    setEditingId(b.id);
    setChapterLabel(b.chapterLabel);
    setPageNumber(b.pageNumber ? String(b.pageNumber) : "");
    setQuote(b.quote || "");
    setNoteHtml(b.noteHtml);
    setComposerOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chapterLabel.trim() && !noteHtml.trim()) return;
    startTransition(async () => {
      if (editingId) {
        await updateBookmarkAction({
          id: editingId,
          bookId,
          chapterLabel: chapterLabel || "General Note",
          pageNumber: pageNumber ? parseInt(pageNumber, 10) : null,
          quote: quote || null,
          noteHtml,
        });
      } else {
        await addBookmarkAction({
          bookId,
          chapterLabel: chapterLabel || "General Note",
          pageNumber: pageNumber ? parseInt(pageNumber, 10) : null,
          quote: quote || null,
          noteHtml,
        });
      }
      resetForm();
    });
  };

  return (
    <section className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#B45335]/12 text-[#B45335] flex items-center justify-center">
            <Bookmark className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-[#2C221E]">
              Chapter Notes &amp; Bookmarks
            </h2>
            <p className="text-xs text-[#6E5D53]">
              Capture your thoughts right as you finish a chapter or memorable part.
            </p>
          </div>
        </div>

        {!composerOpen && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setComposerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Chapter Bookmark
          </button>
        )}
      </div>

      {composerOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#DFD2C0] bg-[#FAF6F0] p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-base font-semibold text-[#2C221E]">
              {editingId ? "Edit Bookmark Note" : "New Chapter / Part Bookmark"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="p-1.5 rounded-lg hover:bg-[#EDE4D7] text-[#6E5D53] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Chapter / Part / Section *
              </label>
              <input
                required
                value={chapterLabel}
                onChange={(e) => setChapterLabel(e.target.value)}
                placeholder="e.g., Chapter 7 — The Letter, or Part II"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Page # (optional)
              </label>
              <input
                type="number"
                min={1}
                value={pageNumber}
                onChange={(e) => setPageNumber(e.target.value)}
                placeholder="e.g., 142"
                className="w-full px-3.5 py-2 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4D3F37] mb-1">
              Favorite Quote / Passage (optional)
            </label>
            <textarea
              rows={2}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Paste a line or passage you want to remember..."
              className="w-full px-3.5 py-2 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] text-sm italic focus:outline-none focus:border-[#B45335]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4D3F37] mb-1.5">
              Your Thoughts
            </label>
            <RichTextEditor
              value={noteHtml}
              onChange={setNoteHtml}
              placeholder="Write down what you felt, noticed, or predict after this part..."
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl text-sm text-[#6E5D53] hover:bg-[#EDE4D7] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving..." : editingId ? "Update Bookmark" : "Save Bookmark"}
            </button>
          </div>
        </form>
      )}

      {bookmarks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E4D9C8] bg-[#FAF6F0]/60 p-8 text-center text-sm text-[#6E5D53]">
          No chapter bookmarks yet. Add one whenever you pause or finish a chapter!
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((b) => (
            <article
              key={b.id}
              className="rounded-2xl border border-[#E4D9C8] bg-[#FAF6F0]/70 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B45335]/12 text-[#8F3A22] text-xs font-semibold">
                    <Bookmark className="w-3 h-3" />
                    {b.chapterLabel}
                  </span>
                  {b.pageNumber && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EDE4D7] text-[#5C4B42] text-xs font-mono">
                      p. {b.pageNumber}
                    </span>
                  )}
                  <span className="text-xs text-[#8A7566]">
                    {new Date(b.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => startEdit(b)}
                    className="p-1.5 rounded-lg text-[#6E5D53] hover:bg-[#EDE4D7] hover:text-[#2C221E] cursor-pointer"
                    title="Edit bookmark"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await deleteBookmarkAction(b.id, bookId);
                      })
                    }
                    className="p-1.5 rounded-lg text-[#6E5D53] hover:bg-[#EDE4D7] hover:text-[#B45335] cursor-pointer"
                    title="Delete bookmark"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {b.quote && (
                <blockquote className="border-l-3 border-[#C97B4B] bg-[#F3ECE1] px-4 py-2.5 rounded-r-xl text-sm italic text-[#4D3F37]">
                  &ldquo;{b.quote}&rdquo;
                </blockquote>
              )}

              <div
                className="hearth-prose text-sm"
                dangerouslySetInnerHTML={{ __html: b.noteHtml }}
              />
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
