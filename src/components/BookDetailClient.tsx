"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Edit3,
  Feather,
  ListChecks,
  Pause,
  Play,
  Plus,
  Save,
  Square,
  Star,
  Trash2,
} from "lucide-react";
import type { Book, BookList, BookmarkEntry, ReadingSession } from "@/db/schema";
import {
  addReadingSessionAction,
  deleteBookAction,
  deleteReadingSessionAction,
  toggleBookInListAction,
  updateBookRatingAction,
  updateBookStatusAction,
  updateOverallReviewAction,
} from "@/lib/actions";
import { DEFAULT_STATUSES, formatDuration, getStatusMeta } from "@/lib/statuses";
import { BookEditModal } from "./BookEditModal";
import { ChapterBookmarks } from "./ChapterBookmarks";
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
  const [activeTab, setActiveTab] = useState<"bookmarks" | "review" | "sessions">(
    "bookmarks"
  );
  const [editOpen, setEditOpen] = useState(false);
  const [reviewHtml, setReviewHtml] = useState(book.overallReviewHtml || "");
  const [reviewSaved, setReviewSaved] = useState(false);
  const [customStatusInput, setCustomStatusInput] = useState("");
  const [showCustomStatus, setShowCustomStatus] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Stopwatch state in left sidebar
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Manual session form
  const [minutes, setMinutes] = useState("25");
  const [pagesRead, setPagesRead] = useState("");
  const [sessionDate, setSessionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [sessionNote, setSessionNote] = useState("");

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [running]);

  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalPages = sessions.reduce((acc, s) => acc + (s.pagesRead || 0), 0);
  const statusMeta = getStatusMeta(book.status);

  const formatClock = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  };

  const handleSaveTimer = () => {
    const mins = Math.max(1, Math.round(elapsedSeconds / 60));
    setRunning(false);
    startTransition(async () => {
      await addReadingSessionAction({
        bookId: book.id,
        durationMinutes: mins,
        pagesRead: null,
        sessionDate: new Date().toISOString().slice(0, 10),
        note: "Timed reading session",
      });
      setElapsedSeconds(0);
    });
  };

  const handleManualSession = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(minutes, 10);
    if (!mins || mins <= 0) return;
    startTransition(async () => {
      await addReadingSessionAction({
        bookId: book.id,
        durationMinutes: mins,
        pagesRead: pagesRead ? parseInt(pagesRead, 10) : null,
        sessionDate,
        note: sessionNote || null,
      });
      setPagesRead("");
      setSessionNote("");
    });
  };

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
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E54] hover:text-[#1F1A17]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Library
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2D9CB] bg-[#FCFBF8] hover:bg-[#EFE9DF] text-xs font-medium text-[#1F1A17] cursor-pointer"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Edit Book / Paste Cover
          </button>
          <button
            type="button"
            onClick={handleDeleteBook}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2D9CB] bg-[#FCFBF8] hover:bg-[#9E472A]/10 hover:text-[#9E472A] text-xs font-medium text-[#6B5E54] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>

      {/* Desktop 2-Column Reading Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-[310px_1fr] gap-8 items-start">
        {/* Left Sticky Column: Book Identity, Metadata, Lists, Stopwatch */}
        <aside className="lg:sticky lg:top-8 space-y-6">
          <div className="rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] p-5 space-y-5">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              title="Click to edit or paste a cover photo"
              className="w-40 aspect-[2/3] mx-auto rounded-md bg-[#EAE2D6] overflow-hidden book-cover-shadow block group relative cursor-pointer"
            >
              {book.coverUrl ? (
                <img
                  src={book.coverUrl}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full p-4 flex items-center justify-center text-center font-serif text-sm font-bold text-[#1F1A17]">
                  {book.title}
                </div>
              )}
              <div className="absolute inset-0 bg-[#1F1A17]/60 text-[#FCFBF8] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-xs font-medium p-2 text-center">
                Edit or Paste Cover
              </div>
            </button>

            <div className="text-center space-y-1">
              <h1 className="font-serif text-xl font-bold text-[#1F1A17] leading-snug">
                {book.title}
              </h1>
              <p className="text-sm text-[#6B5E54]">{book.authors}</p>
              <p className="text-xs text-[#96887C] pt-0.5">
                {[
                  book.publishedYear,
                  book.pageCount ? `${book.pageCount} pages` : null,
                  book.publisher,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>

            {book.description && (
              <p className="text-xs text-[#574C43] leading-relaxed line-clamp-4 pt-3 border-t border-[#EFE9DF]">
                {book.description}
              </p>
            )}

            {/* Shelf & Rating */}
            <div className="space-y-3 pt-3 border-t border-[#EFE9DF]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#6B5E54]">Shelf</span>
                <select
                  value={
                    DEFAULT_STATUSES.some((s) => s.value === book.status)
                      ? book.status
                      : "__custom_current__"
                  }
                  onChange={(e) => handleStatusChange(e.target.value)}
                  disabled={isPending}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-xs font-medium text-[#1F1A17] focus:outline-none cursor-pointer"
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
                <form onSubmit={handleSaveCustomStatus} className="flex gap-1.5">
                  <input
                    autoFocus
                    value={customStatusInput}
                    onChange={(e) => setCustomStatusInput(e.target.value)}
                    placeholder="e.g., Re-reading"
                    className="flex-1 px-2.5 py-1 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-xs"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1 rounded-lg bg-[#1F1A17] text-[#FCFBF8] text-xs cursor-pointer"
                  >
                    Set
                  </button>
                </form>
              )}

              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#6B5E54]">Rating</span>
                <div className="flex items-center gap-1">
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
                      >
                        <Star
                          className={`w-4 h-4 ${
                            filled
                              ? "fill-[#B87D2B] text-[#B87D2B]"
                              : "text-[#D6CBB9]"
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Lists */}
            {allLists.length > 0 && (
              <div className="space-y-2 pt-3 border-t border-[#EFE9DF]">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E54]">
                  <ListChecks className="w-3.5 h-3.5" />
                  Book Lists
                </span>
                <div className="flex flex-wrap gap-1.5">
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#1F1A17] text-[#FCFBF8] border-[#1F1A17]"
                            : "bg-[#F7F3EC] text-[#574C43] border-[#E2D9CB] hover:border-[#9E472A]"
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
              </div>
            )}
          </div>

          {/* Compact Reading Stopwatch Widget */}
          <div className="rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F1A17]">
                <Clock className="w-3.5 h-3.5 text-[#3D5A45]" />
                Reading Timer
              </span>
              <span className="text-xs font-mono text-[#6B5E54]">
                Total: {formatDuration(totalMinutes)}
              </span>
            </div>

            <div className="flex items-center justify-between bg-[#F4EFE7] border border-[#E2D9CB] rounded-lg px-3 py-2">
              <span className="font-mono text-lg font-semibold text-[#1F1A17]">
                {formatClock(elapsedSeconds)}
              </span>
              <div className="flex items-center gap-1.5">
                {!running ? (
                  <button
                    type="button"
                    onClick={() => setRunning(true)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#3D5A45] hover:bg-[#314A38] text-[#FCFBF8] text-xs font-medium cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    Start
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setRunning(false)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#B87D2B] hover:bg-[#9C6922] text-[#FCFBF8] text-xs font-medium cursor-pointer"
                  >
                    <Pause className="w-3 h-3" />
                    Pause
                  </button>
                )}
                {elapsedSeconds > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveTimer}
                    disabled={isPending}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#9E472A] hover:bg-[#863B22] text-[#FCFBF8] text-xs font-medium cursor-pointer"
                  >
                    <Square className="w-3 h-3" />
                    Save
                  </button>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Writing Studio */}
        <div className="min-w-0 space-y-6">
          {/* Studio Tab Bar */}
          <div className="flex items-center gap-1 border-b border-[#E2D9CB]">
            <button
              type="button"
              onClick={() => setActiveTab("bookmarks")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                activeTab === "bookmarks"
                  ? "border-[#9E472A] text-[#1F1A17]"
                  : "border-transparent text-[#6B5E54] hover:text-[#1F1A17]"
              }`}
            >
              <Bookmark className="w-4 h-4" />
              Chapter Notes &amp; Bookmarks
              <span className="text-xs font-mono px-1.5 py-0.5 rounded-md bg-[#EFE9DF] text-[#6B5E54]">
                {bookmarks.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("review")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                activeTab === "review"
                  ? "border-[#9E472A] text-[#1F1A17]"
                  : "border-transparent text-[#6B5E54] hover:text-[#1F1A17]"
              }`}
            >
              <Feather className="w-4 h-4" />
              Overall Review &amp; Log
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sessions")}
              className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors cursor-pointer -mb-px ${
                activeTab === "sessions"
                  ? "border-[#9E472A] text-[#1F1A17]"
                  : "border-transparent text-[#6B5E54] hover:text-[#1F1A17]"
              }`}
            >
              <Clock className="w-4 h-4" />
              Reading Sessions
              <span className="text-xs font-mono px-1.5 py-0.5 rounded-md bg-[#EFE9DF] text-[#6B5E54]">
                {sessions.length}
              </span>
            </button>
          </div>

          {/* Tab 1: Chapter Bookmarks */}
          {activeTab === "bookmarks" && (
            <ChapterBookmarks bookId={book.id} bookmarks={bookmarks} />
          )}

          {/* Tab 2: Spacious Overall Review */}
          {activeTab === "review" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#1F1A17]">
                    Overall Review &amp; Reading Log
                  </h2>
                  <p className="text-xs text-[#6B5E54]">
                    Full-width rich text space for your reflections, themes, and takeaways.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {reviewSaved && (
                    <span className="text-xs font-medium text-[#3D5A45]">Saved</span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveReview}
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#1F1A17] hover:bg-[#342C27] text-[#FCFBF8] text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    {isPending ? "Saving..." : "Save Review"}
                  </button>
                </div>
              </div>

              <RichTextEditor
                value={reviewHtml}
                onChange={setReviewHtml}
                placeholder="Write your full review or reading log here..."
                defaultExpanded
              />
            </section>
          )}

          {/* Tab 3: Reading Sessions */}
          {activeTab === "sessions" && (
            <section className="space-y-6">
              <div className="rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold text-[#1F1A17]">
                    Log Reading Session
                  </h2>
                  <span className="text-xs text-[#6B5E54]">
                    Total: <strong className="text-[#1F1A17]">{formatDuration(totalMinutes)}</strong>
                    {totalPages > 0 && ` · ${totalPages} pages`}
                  </span>
                </div>

                <form
                  onSubmit={handleManualSession}
                  className="grid grid-cols-2 sm:grid-cols-5 gap-2.5"
                >
                  <input
                    type="number"
                    min={1}
                    required
                    value={minutes}
                    onChange={(e) => setMinutes(e.target.value)}
                    placeholder="Minutes"
                    className="px-3 py-2 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-sm focus:outline-none focus:border-[#9E472A]"
                  />
                  <input
                    type="number"
                    min={1}
                    value={pagesRead}
                    onChange={(e) => setPagesRead(e.target.value)}
                    placeholder="Pages (opt)"
                    className="px-3 py-2 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-sm focus:outline-none focus:border-[#9E472A]"
                  />
                  <input
                    type="date"
                    value={sessionDate}
                    onChange={(e) => setSessionDate(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-sm focus:outline-none focus:border-[#9E472A]"
                  />
                  <input
                    type="text"
                    value={sessionNote}
                    onChange={(e) => setSessionNote(e.target.value)}
                    placeholder="Note (opt)"
                    className="px-3 py-2 rounded-lg border border-[#E2D9CB] bg-[#F7F3EC] text-sm focus:outline-none focus:border-[#9E472A]"
                  />
                  <button
                    type="submit"
                    disabled={isPending}
                    className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-[#1F1A17] hover:bg-[#342C27] text-[#FCFBF8] text-sm font-medium cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Log
                  </button>
                </form>
              </div>

              {sessions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#D6CBB9] bg-[#FCFBF8] p-10 text-center text-sm text-[#6B5E54]">
                  No reading sessions logged yet. Start the timer on the left or log a session above.
                </div>
              ) : (
                <div className="rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] overflow-hidden">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-[#E2D9CB] bg-[#F4EFE7] text-[11px] font-semibold uppercase tracking-wider text-[#6B5E54]">
                        <th className="py-2.5 px-4">Date</th>
                        <th className="py-2.5 px-4">Duration</th>
                        <th className="py-2.5 px-4">Pages</th>
                        <th className="py-2.5 px-4">Note</th>
                        <th className="py-2.5 px-4 text-right" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE9DF]">
                      {sessions.map((s) => (
                        <tr key={s.id}>
                          <td className="py-2.5 px-4 font-mono text-xs text-[#6B5E54]">
                            {s.sessionDate}
                          </td>
                          <td className="py-2.5 px-4 font-medium text-[#3D5A45]">
                            {formatDuration(s.durationMinutes)}
                          </td>
                          <td className="py-2.5 px-4 font-mono text-xs text-[#6B5E54]">
                            {s.pagesRead || "—"}
                          </td>
                          <td className="py-2.5 px-4 text-xs text-[#574C43] italic">
                            {s.note || "—"}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                startTransition(async () => {
                                  await deleteReadingSessionAction(s.id, book.id);
                                })
                              }
                              className="p-1 text-[#96887C] hover:text-[#9E472A] cursor-pointer"
                              title="Delete session"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      <BookEditModal
        book={book}
        open={editOpen}
        onClose={() => setEditOpen(false)}
      />
    </div>
  );
}
