"use client";

import { useState, useTransition } from "react";
import { X, Save } from "lucide-react";
import type { Book } from "@/db/schema";
import { updateBookDetailsAction } from "@/lib/actions";
import { DEFAULT_STATUSES } from "@/lib/statuses";
import { CoverPicker } from "./CoverPicker";

export function BookEditModal({
  book,
  open,
  onClose,
}: {
  book: Book;
  open: boolean;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(book.title);
  const [authors, setAuthors] = useState(book.authors);
  const [coverUrl, setCoverUrl] = useState<string | null>(book.coverUrl);
  const [description, setDescription] = useState(book.description || "");
  const [pageCount, setPageCount] = useState(book.pageCount ? String(book.pageCount) : "");
  const [isbn, setIsbn] = useState(book.isbn || "");
  const [publishedYear, setPublishedYear] = useState(book.publishedYear || "");
  const [publisher, setPublisher] = useState(book.publisher || "");
  const [status, setStatus] = useState(book.status);
  const [startedAt, setStartedAt] = useState(book.startedAt || "");
  const [finishedAt, setFinishedAt] = useState(book.finishedAt || "");
  const [isPending, startTransition] = useTransition();

  if (!open) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      await updateBookDetailsAction({
        id: book.id,
        title,
        authors,
        coverUrl,
        description: description || null,
        pageCount: pageCount ? parseInt(pageCount, 10) : null,
        isbn: isbn || null,
        publishedYear: publishedYear || null,
        publisher: publisher || null,
        status,
        rating: book.rating,
        startedAt: startedAt || null,
        finishedAt: finishedAt || null,
      });
      onClose();
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2C221E]/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#FFFDF9] border border-[#E4D9C8] shadow-xl p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="font-serif text-xl font-bold text-[#2C221E]">
              Customize Book Details
            </h2>
            <p className="text-xs text-[#6E5D53]">
              Changes are saved only to your personal library and never affect the live API.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-[#F3ECE1] text-[#6E5D53] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E5D53] mb-2">
              Cover Photo
            </label>
            <CoverPicker value={coverUrl} onChange={setCoverUrl} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Title *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Author(s) *
              </label>
              <input
                required
                value={authors}
                onChange={(e) => setAuthors(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Shelf Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              >
                {DEFAULT_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Pages
              </label>
              <input
                type="number"
                min={1}
                value={pageCount}
                onChange={(e) => setPageCount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Year
              </label>
              <input
                value={publishedYear}
                onChange={(e) => setPublishedYear(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                ISBN
              </label>
              <input
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Publisher
              </label>
              <input
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Started Date
              </label>
              <input
                type="date"
                value={startedAt}
                onChange={(e) => setStartedAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Finished Date
              </label>
              <input
                type="date"
                value={finishedAt}
                onChange={(e) => setFinishedAt(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4D3F37] mb-1">
              Synopsis / Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-[#6E5D53] hover:bg-[#F3ECE1] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
