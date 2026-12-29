import { desc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, readingSessions } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { AppNav } from "@/components/AppNav";
import { ShelfClient } from "@/components/ShelfClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const [allBooks, allSessions] = await Promise.all([
    db.select().from(books).orderBy(desc(books.updatedAt)),
    db.select().from(readingSessions),
  ]);

  const minutesByBook: Record<string, number> = {};
  for (const s of allSessions) {
    minutesByBook[s.bookId] = (minutesByBook[s.bookId] || 0) + s.durationMinutes;
  }

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav active="shelf" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-7">
          <h1 className="font-serif text-3xl font-bold text-[#2C221E] tracking-tight">
            My Bookshelf
          </h1>
          <p className="text-sm text-[#6E5D53] mt-1">
            Your private library, reading progress, chapter notes, and time logged.
          </p>
        </div>
        <ShelfClient books={allBooks} minutesByBook={minutesByBook} />
      </main>
    </div>
  );
}
