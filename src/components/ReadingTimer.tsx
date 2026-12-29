"use client";

import { useEffect, useState, useTransition } from "react";
import { Clock, Pause, Play, Plus, Square, Trash2 } from "lucide-react";
import type { ReadingSession } from "@/db/schema";
import { addReadingSessionAction, deleteReadingSessionAction } from "@/lib/actions";
import { formatDuration } from "@/lib/statuses";

export function ReadingTimer({
  bookId,
  sessions,
}: {
  bookId: string;
  sessions: ReadingSession[];
}) {
  const [running, setRunning] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Manual form
  const [minutes, setMinutes] = useState("25");
  const [pagesRead, setPagesRead] = useState("");
  const [sessionDate, setSessionDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [note, setNote] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalPages = sessions.reduce((acc, s) => acc + (s.pagesRead || 0), 0);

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
        bookId,
        durationMinutes: mins,
        pagesRead: pagesRead ? parseInt(pagesRead, 10) : null,
        sessionDate: new Date().toISOString().slice(0, 10),
        note: note || "Timed reading session",
      });
      setElapsedSeconds(0);
      setPagesRead("");
      setNote("");
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = parseInt(minutes, 10);
    if (!mins || mins <= 0) return;
    startTransition(async () => {
      await addReadingSessionAction({
        bookId,
        durationMinutes: mins,
        pagesRead: pagesRead ? parseInt(pagesRead, 10) : null,
        sessionDate,
        note: note || null,
      });
      setPagesRead("");
      setNote("");
    });
  };

  return (
    <section className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#4F6F58]/15 text-[#36523E] flex items-center justify-center">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-[#2C221E]">
              Time Spent Reading
            </h2>
            <p className="text-xs text-[#6E5D53]">
              Total: <strong className="text-[#2C221E]">{formatDuration(totalMinutes)}</strong>
              {totalPages > 0 && (
                <>
                  {" "}
                  · <strong className="text-[#2C221E]">{totalPages}</strong> pages logged
                </>
              )}
            </p>
          </div>
        </div>

        {/* Live Stopwatch */}
        <div className="flex items-center gap-2 bg-[#F3ECE1] border border-[#E4D9C8] rounded-xl px-3 py-2">
          <span className="font-mono text-base font-semibold text-[#2C221E] min-w-[68px]">
            {formatClock(elapsedSeconds)}
          </span>
          {!running ? (
            <button
              type="button"
              onClick={() => setRunning(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#4F6F58] hover:bg-[#3E5A46] text-[#FAF6F0] text-xs font-medium cursor-pointer"
            >
              <Play className="w-3 h-3" />
              Start
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setRunning(false)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#C68B33] hover:bg-[#AD7728] text-[#FAF6F0] text-xs font-medium cursor-pointer"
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
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#B45335] hover:bg-[#9C442A] text-[#FAF6F0] text-xs font-medium cursor-pointer"
            >
              <Square className="w-3 h-3" />
              Log
            </button>
          )}
        </div>
      </div>

      {/* Quick Manual Log */}
      <form onSubmit={handleManualSubmit} className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <input
          type="number"
          min={1}
          required
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          placeholder="Minutes"
          className="px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
        />
        <input
          type="number"
          min={1}
          value={pagesRead}
          onChange={(e) => setPagesRead(e.target.value)}
          placeholder="Pages (opt)"
          className="px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
        />
        <input
          type="date"
          value={sessionDate}
          onChange={(e) => setSessionDate(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
        />
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Short note (opt)"
          className="px-3 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
        />
        <button
          type="submit"
          disabled={isPending}
          className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-sm font-medium transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Log Time
        </button>
      </form>

      {/* Session History */}
      {sessions.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[#EFE7DA]">
          {sessions.slice(0, 6).map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between text-xs py-1.5 px-3 rounded-xl bg-[#FAF6F0] border border-[#EFE7DA]"
            >
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-[#6E5D53]">{s.sessionDate}</span>
                <span className="font-semibold text-[#36523E]">
                  {formatDuration(s.durationMinutes)}
                </span>
                {s.pagesRead && (
                  <span className="text-[#6E5D53]">{s.pagesRead} pages</span>
                )}
                {s.note && <span className="text-[#4D3F37] italic">{s.note}</span>}
              </div>
              <button
                type="button"
                onClick={() =>
                  startTransition(async () => {
                    await deleteReadingSessionAction(s.id, bookId);
                  })
                }
                className="p-1 text-[#8A7566] hover:text-[#B45335] cursor-pointer"
                title="Delete session"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
