"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookPlus, Check, Loader2, Plus, Search, Sparkles } from "lucide-react";
import type { ExternalBookResult } from "@/lib/book-search";
import { addBookAction } from "@/lib/actions";
import { DEFAULT_STATUSES } from "@/lib/statuses";
import { CoverPicker } from "./CoverPicker";

export function SearchClient() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<"google" | "openlibrary">("google");
  const [results, setResults] = useState<ExternalBookResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedIds, setAddedIds] = useState<Record<string, string>>({});
  const [selectedStatuses, setSelectedStatuses] = useState<Record<string, string>>({});
  const [isPending, startTransition] = useTransition();

  // Manual book modal
  const [manualOpen, setManualOpen] = useState(false);
  const [mTitle, setMTitle] = useState("");
  const [mAuthors, setMAuthors] = useState("");
  const [mCover, setMCover] = useState<string | null>(null);
  const [mPages, setMPages] = useState("");
  const [mYear, setMYear] = useState("");
  const [mStatus, setMStatus] = useState("want_to_read");
  const [mDesc, setMDesc] = useState("");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/books/search?q=${encodeURIComponent(query.trim())}&source=${source}`
      );
      if (!res.ok) {
        throw new Error("Search failed");
      }
      const data = (await res.json()) as { results?: ExternalBookResult[]; error?: string };
      setResults(data.results || []);
      if (data.error) setError(data.error);
    } catch {
      setError("Could not reach the book catalog right now. Try switching source or adding manually.");
    } finally {
      setSearching(false);
    }
  };

  const handleAddExternal = (book: ExternalBookResult) => {
    const status = selectedStatuses[book.externalId] || "want_to_read";
    startTransition(async () => {
      const res = await addBookAction({
        externalId: book.externalId,
        source: book.source,
        title: book.title,
        authors: book.authors,
        description: book.description,
        coverUrl: book.coverUrl,
        pageCount: book.pageCount,
        isbn: book.isbn,
        publishedYear: book.publishedYear,
        publisher: book.publisher,
        status,
      });
      setAddedIds((prev) => ({ ...prev, [book.externalId]: res.id }));
    });
  };

  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    startTransition(async () => {
      const res = await addBookAction({
        source: "manual",
        title: mTitle,
        authors: mAuthors || "Unknown Author",
        coverUrl: mCover,
        pageCount: mPages ? parseInt(mPages, 10) : null,
        publishedYear: mYear || null,
        description: mDesc || null,
        status: mStatus,
      });
      setManualOpen(false);
      router.push(`/books/${res.id}`);
    });
  };

  return (
    <div className="space-y-6">
      {/* Search Bar & Source Toggle */}
      <form
        onSubmit={handleSearch}
        className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4 sm:p-5 space-y-3 shadow-xs"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#8A7566] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by title, author, or ISBN..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
            />
          </div>
          <button
            type="submit"
            disabled={searching}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
          >
            {searching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Searching...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Search Live
              </>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[#6E5D53]">Live Source:</span>
            <button
              type="button"
              onClick={() => setSource("google")}
              className={`px-3 py-1 rounded-full font-medium cursor-pointer transition-colors ${
                source === "google"
                  ? "bg-[#2C221E] text-[#FAF6F0]"
                  : "bg-[#EFE7DA] text-[#5C4B42] hover:bg-[#E4D9C8]"
              }`}
            >
              Google Books
            </button>
            <button
              type="button"
              onClick={() => setSource("openlibrary")}
              className={`px-3 py-1 rounded-full font-medium cursor-pointer transition-colors ${
                source === "openlibrary"
                  ? "bg-[#2C221E] text-[#FAF6F0]"
                  : "bg-[#EFE7DA] text-[#5C4B42] hover:bg-[#E4D9C8]"
              }`}
            >
              Open Library
            </button>
          </div>

          <button
            type="button"
            onClick={() => setManualOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45335] hover:text-[#8F3A22] cursor-pointer"
          >
            <BookPlus className="w-4 h-4" />
            {manualOpen ? "Hide Manual Entry" : "Or Add Book Manually (with Clipboard Cover)"}
          </button>
        </div>
      </form>

      {/* Manual Book Form */}
      {manualOpen && (
        <form
          onSubmit={handleAddManual}
          className="rounded-2xl border border-[#DFD2C0] bg-[#FFFDF9] p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#B45335]" />
            <h2 className="font-serif text-lg font-bold text-[#2C221E]">
              Add Custom Book
            </h2>
          </div>

          <CoverPicker value={mCover} onChange={setMCover} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Title *
              </label>
              <input
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                placeholder="Book title"
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Author(s)
              </label>
              <input
                value={mAuthors}
                onChange={(e) => setMAuthors(e.target.value)}
                placeholder="Author name"
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Shelf Status
              </label>
              <select
                value={mStatus}
                onChange={(e) => setMStatus(e.target.value)}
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
                value={mPages}
                onChange={(e) => setMPages(e.target.value)}
                placeholder="e.g., 320"
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4D3F37] mb-1">
                Published Year
              </label>
              <input
                value={mYear}
                onChange={(e) => setMYear(e.target.value)}
                placeholder="e.g., 2024"
                className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4D3F37] mb-1">
              Synopsis (optional)
            </label>
            <textarea
              rows={3}
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-sm font-medium cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Save to My Shelf
            </button>
          </div>
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-[#B45335]/30 bg-[#B45335]/10 px-4 py-3 text-sm text-[#8F3A22]">
          {error}
        </div>
      )}

      {/* Live Search Results */}
      {results.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {results.map((book) => {
            const addedBookId = addedIds[book.externalId];
            const status = selectedStatuses[book.externalId] || "want_to_read";

            return (
              <div
                key={book.externalId}
                className="flex gap-4 rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4"
              >
                <div className="w-24 h-36 shrink-0 rounded-xl bg-[#EFE7DA] overflow-hidden border border-[#E4D9C8]">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full p-2 flex items-center justify-center text-center text-[11px] text-[#6E5D53] font-serif">
                      {book.title}
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                  <div>
                    <h3 className="font-serif font-bold text-base text-[#2C221E] line-clamp-2">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#6E5D53] mt-0.5">{book.authors}</p>
                    <p className="text-[11px] text-[#8A7566] mt-1">
                      {[
                        book.publishedYear,
                        book.pageCount ? `${book.pageCount} pages` : null,
                        book.source === "google_books" ? "Google Books" : "Open Library",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {book.description && (
                      <p className="text-xs text-[#4D3F37] line-clamp-2 mt-2">
                        {book.description}
                      </p>
                    )}
                  </div>

                  {addedBookId ? (
                    <div className="flex items-center justify-between pt-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#36523E]">
                        <Check className="w-4 h-4" />
                        Added to shelf
                      </span>
                      <button
                        type="button"
                        onClick={() => router.push(`/books/${addedBookId}`)}
                        className="text-xs font-medium text-[#B45335] hover:underline cursor-pointer"
                      >
                        Open Book &rarr;
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 pt-2">
                      <select
                        value={status}
                        onChange={(e) =>
                          setSelectedStatuses((prev) => ({
                            ...prev,
                            [book.externalId]: e.target.value,
                          }))
                        }
                        className="px-2.5 py-1.5 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-xs text-[#2C221E] focus:outline-none"
                      >
                        {DEFAULT_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleAddExternal(book)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-xs font-medium transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add to Shelf
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
