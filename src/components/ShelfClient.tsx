"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, Clock, Plus, Search, Star } from "lucide-react";
import type { Book } from "@/db/schema";
import { DEFAULT_STATUSES, formatDuration, getStatusMeta } from "@/lib/statuses";

export function ShelfClient({
  books,
  minutesByBook,
}: {
  books: Book[];
  minutesByBook: Record<string, number>;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const availableStatuses = useMemo(() => {
    const known = new Set<string>(DEFAULT_STATUSES.map((s) => s.value));
    const extras: string[] = [];
    for (const b of books) {
      if (!known.has(b.status)) {
        known.add(b.status);
        extras.push(b.status);
      }
    }
    return [
      ...DEFAULT_STATUSES.map((s) => ({ value: s.value, label: s.label })),
      ...extras.map((e) => ({ value: e, label: getStatusMeta(e).label })),
    ];
  }, [books]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      if (statusFilter !== "all" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.authors.toLowerCase().includes(q)
      );
    });
  }, [books, statusFilter, query]);

  const totalMinutes = Object.values(minutesByBook).reduce((a, b) => a + b, 0);
  const readCount = books.filter((b) => b.status === "read").length;
  const readingCount = books.filter((b) => b.status === "currently_reading").length;

  return (
    <div className="space-y-8">
      {/* Warm Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4">
          <p className="text-xs text-[#6E5D53]">On Shelf</p>
          <p className="font-serif text-2xl font-bold text-[#2C221E] mt-0.5">
            {books.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4">
          <p className="text-xs text-[#6E5D53]">Currently Reading</p>
          <p className="font-serif text-2xl font-bold text-[#8C5B12] mt-0.5">
            {readingCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4">
          <p className="text-xs text-[#6E5D53]">Books Finished</p>
          <p className="font-serif text-2xl font-bold text-[#36523E] mt-0.5">
            {readCount}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-4">
          <p className="text-xs text-[#6E5D53]">Time Spent Reading</p>
          <p className="font-serif text-2xl font-bold text-[#B45335] mt-0.5">
            {formatDuration(totalMinutes)}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === "all"
                ? "bg-[#2C221E] text-[#FAF6F0]"
                : "bg-[#EFE7DA] text-[#5C4B42] hover:bg-[#E4D9C8]"
            }`}
          >
            All ({books.length})
          </button>
          {availableStatuses.map((s) => {
            const count = books.filter((b) => b.status === s.value).length;
            const active = statusFilter === s.value;
            return (
              <button
                key={s.value}
                type="button"
                onClick={() => setStatusFilter(s.value)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#2C221E] text-[#FAF6F0]"
                    : "bg-[#EFE7DA] text-[#5C4B42] hover:bg-[#E4D9C8]"
                }`}
              >
                {s.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-[#8A7566] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter your shelf..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] text-sm focus:outline-none focus:border-[#B45335]"
            />
          </div>
          <Link
            href="/search"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors shrink-0"
          >
            <Plus className="w-4 h-4" />
            Add Book
          </Link>
        </div>
      </div>

      {/* Bookshelf Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4C4AE] bg-[#FFFDF9] p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 mx-auto text-[#B45335]/70" />
          <h2 className="font-serif text-xl font-semibold text-[#2C221E]">
            {books.length === 0 ? "Your bookshelf is waiting" : "No matching books"}
          </h2>
          <p className="text-sm text-[#6E5D53] max-w-md mx-auto">
            {books.length === 0
              ? "Search live across Google Books & Open Library, or add a book manually with your own pasted cover photo."
              : "Try clearing your filter or search query."}
          </p>
          {books.length === 0 && (
            <div className="pt-2">
              <Link
                href="/search"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Find Your First Book
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filtered.map((book) => {
            const meta = getStatusMeta(book.status);
            const mins = minutesByBook[book.id] || 0;
            return (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="group flex flex-col rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] overflow-hidden hover:border-[#C97B4B] hover:shadow-md transition-all"
              >
                <div className="aspect-[2/3] w-full bg-[#EFE7DA] relative overflow-hidden">
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full p-4 flex flex-col justify-between bg-gradient-to-br from-[#EFE7DA] to-[#E2D4C0]">
                      <span className="text-[10px] uppercase tracking-widest text-[#6E5D53]">
                        Hearthbook
                      </span>
                      <p className="font-serif text-base font-bold text-[#2C221E] line-clamp-4">
                        {book.title}
                      </p>
                      <p className="text-xs text-[#6E5D53] truncate">{book.authors}</p>
                    </div>
                  )}
                  <span
                    className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border backdrop-blur-sm bg-[#FFFDF9]/90 ${meta.text} ${meta.border}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                    {meta.label}
                  </span>
                </div>

                <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <h3 className="font-serif font-semibold text-sm text-[#2C221E] line-clamp-2 group-hover:text-[#B45335] transition-colors">
                      {book.title}
                    </h3>
                    <p className="text-xs text-[#6E5D53] line-clamp-1 mt-0.5">
                      {book.authors}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#6E5D53] pt-1">
                    {book.rating ? (
                      <span className="inline-flex items-center gap-0.5 text-[#C68B33] font-medium">
                        <Star className="w-3 h-3 fill-[#C68B33]" />
                        {book.rating}/5
                      </span>
                    ) : (
                      <span />
                    )}
                    {mins > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#4F6F58]">
                        <Clock className="w-3 h-3" />
                        {formatDuration(mins)}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
