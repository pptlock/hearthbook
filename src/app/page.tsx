import { desc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, readingSessions } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { AppShell } from "@/components/AppShell";
import { ShelfClient } from "@/components/ShelfClient";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ shelf?: string }>;
}) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();
  const params = await searchParams;
  const activeShelf = params?.shelf || "all";

  const [allBooks, allSessions] = await Promise.all([
    db.select().from(books).orderBy(desc(books.updatedAt)),
    db.select().from(readingSessions),
  ]);

  const minutesByBook: Record<string, number> = {};
  for (const s of allSessions) {
    minutesByBook[s.bookId] = (minutesByBook[s.bookId] || 0) + s.durationMinutes;
  }

  return (
    <AppShell>
      <ShelfClient
        books={allBooks}
        minutesByBook={minutesByBook}
        activeShelf={activeShelf}
      />
    </AppShell>
  );
}
