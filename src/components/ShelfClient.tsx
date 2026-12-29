"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  LayoutGrid,
  List as ListIcon,
  Plus,
  Search,
  Star,
} from "lucide-react";
import type { Book } from "@/db/schema";
import { formatDuration, getStatusMeta } from "@/lib/statuses";

export function ShelfClient({
  books,
  minutesByBook,
  activeShelf = "all",
}: {
  books: Book[];
  minutesByBook: Record<string, number>;
  activeShelf?: string;
}) {
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      if (activeShelf !== "all" && b.status !== activeShelf) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.authors.toLowerCase().includes(q)
      );
    });
  }, [books, activeShelf, query]);

  const currentlyReading = useMemo(
    () => books.filter((b) => b.status === "currently_reading"),
    [books]
  );

  const shelfTitle =
    activeShelf === "all" ? "All Books" : getStatusMeta(activeShelf).label;

  return (
    <div className="space-y-8">
      {/* Desktop Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[#E2D9CB]">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#1F1A17] tracking-tight">
            {shelfTitle}
          </h1>
          <p className="text-sm text-[#6B5E54] mt-1">
            {filtered.length} {filtered.length === 1 ? "book" : "books"}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative w-64">
            <Search className="w-4 h-4 text-[#96887C] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by title or author..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E2D9CB] bg-[#FCFBF8] text-sm text-[#1F1A17] placeholder:text-[#96887C] focus:outline-none focus:border-[#9E472A]"
            />
          </div>

          <div className="hidden sm:flex items-center rounded-lg border border-[#E2D9CB] bg-[#FCFBF8] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Bookcase grid"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#EFE9DF] text-[#1F1A17]"
                  : "text-[#96887C] hover:text-[#1F1A17]"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              title="Table view"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#EFE9DF] text-[#1F1A17]"
                  : "text-[#96887C] hover:text-[#1F1A17]"
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#9E472A] hover:bg-[#863B22] text-[#FCFBF8] text-sm font-medium transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Book
          </Link>
        </div>
      </div>

      {/* Currently Reading Spotlight (only on All Books when not filtering) */}
      {activeShelf === "all" && !query && currentlyReading.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#96887C]">
            Currently Reading
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {currentlyReading.slice(0, 3).map((book) => {
              const mins = minutesByBook[book.id] || 0;
              return (
                <Link
                  key={book.id}
                  href={`/books/${book.id}`}
                  className="group flex gap-4 p-4 rounded-xl bg-[#FCFBF8] border border-[#E2D9CB] hover:border-[#C5B5A2] transition-all"
                >
                  <div className="w-16 h-24 shrink-0 rounded-md overflow-hidden bg-[#EAE2D6] book-cover-shadow">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-2 flex items-center justify-center text-center font-serif text-[11px] text-[#1F1A17]">
                        {book.title}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                    <div>
                      <h3 className="font-serif font-semibold text-base text-[#1F1A17] line-clamp-1 group-hover:text-[#9E472A] transition-colors">
                        {book.title}
                      </h3>
                      <p className="text-xs text-[#6B5E54] line-clamp-1 mt-0.5">
                        {book.authors}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[#6B5E54]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#3D5A45]" />
                        {mins > 0 ? `${formatDuration(mins)} logged` : "No time logged yet"}
                      </span>
                      <span className="font-medium text-[#9E472A]">Open &rarr;</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6CBB9] bg-[#FCFBF8] py-16 px-6 text-center space-y-3">
          <BookOpen className="w-9 h-9 mx-auto text-[#9E472A]/70" />
          <h2 className="font-serif text-xl font-semibold text-[#1F1A17]">
            {books.length === 0 ? "Your library is empty" : "No books on this shelf"}
          </h2>
          <p className="text-sm text-[#6B5E54] max-w-md mx-auto">
            {books.length === 0
              ? "Search Google Books or Open Library, or add a book manually with a pasted cover photo."
              : "Try another shelf or add a book to this one."}
          </p>
          <div className="pt-2">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#9E472A] hover:bg-[#863B22] text-[#FCFBF8] text-sm font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Find &amp; Add Books
            </Link>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        /* Clean Tactile Bookcase Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-6 gap-y-8">
          {filtered.map((book) => {
            const mins = minutesByBook[book.id] || 0;
            return (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="group flex flex-col"
              >
                <div className="aspect-[2/3] w-full rounded-md bg-[#EAE2D6] overflow-hidden book-cover-shadow transition-transform duration-300 group-hover:-translate-y-1">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full p-4 flex flex-col justify-between bg-gradient-to-br from-[#EAE2D6] to-[#DDD2C2]">
                      <span className="text-[10px] uppercase tracking-widest text-[#6B5E54]">
                        Hearthbook
                      </span>
                      <p className="font-serif text-sm font-bold text-[#1F1A17] line-clamp-4">
                        {book.title}
                      </p>
                      <p className="text-[11px] text-[#6B5E54] truncate">{book.authors}</p>
                    </div>
                  )}
                </div>

                <div className="mt-3 space-y-1">
                  <h3 className="font-serif text-sm font-semibold text-[#1F1A17] line-clamp-2 leading-snug group-hover:text-[#9E472A] transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-xs text-[#6B5E54] line-clamp-1">{book.authors}</p>
                  {(book.rating || mins > 0) && (
                    <div className="flex items-center gap-3 pt-0.5 text-[11px] text-[#6B5E54]">
                      {book.rating && (
                        <span className="inline-flex items-center gap-0.5 text-[#B87D2B] font-medium">
                          <Star className="w-3 h-3 fill-[#B87D2B]" />
                          {book.rating}
                        </span>
                      )}
                      {mins > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#3D5A45]">
                          <Clock className="w-3 h-3" />
                          {formatDuration(mins)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        /* Desktop Library Table View */
        <div className="rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E2D9CB] bg-[#F4EFE7] text-[11px] font-semibold uppercase tracking-wider text-[#6B5E54]">
                <th className="py-3 px-4">Book</th>
                <th className="py-3 px-4">Shelf</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Pages</th>
                <th className="py-3 px-4 text-right">Time Read</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF] text-sm">
              {filtered.map((book) => {
                const meta = getStatusMeta(book.status);
                const mins = minutesByBook[book.id] || 0;
                return (
                  <tr key={book.id} className="hover:bg-[#F7F3EC] transition-colors">
                    <td className="py-3 px-4">
                      <Link
                        href={`/books/${book.id}`}
                        className="flex items-center gap-3 group"
                      >
                        <div className="w-9 h-13 rounded-xs bg-[#EAE2D6] overflow-hidden shrink-0">
                          {book.coverUrl && (
                            <img
                              src={book.coverUrl}
                              alt=""
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-serif font-semibold text-[#1F1A17] group-hover:text-[#9E472A] truncate">
                            {book.title}
                          </p>
                          <p className="text-xs text-[#6B5E54] truncate">{book.authors}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.bg} ${meta.text} ${meta.border}`}
                      >
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {book.rating ? (
                        <span className="inline-flex items-center gap-1 text-[#B87D2B] font-medium">
                          <Star className="w-3.5 h-3.5 fill-[#B87D2B]" />
                          {book.rating}/5
                        </span>
                      ) : (
                        <span className="text-[#96887C]">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-[#6B5E54]">
                      {book.pageCount || "—"}
                    </td>
                    <td className="py-3 px-4 text-xs font-mono text-[#3D5A45] text-right">
                      {mins > 0 ? formatDuration(mins) : "—"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
