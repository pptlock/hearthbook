import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, bookmarks, listBooks, lists, readingSessions } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { AppShell } from "@/components/AppShell";
import { BookDetailClient } from "@/components/BookDetailClient";

export const dynamic = "force-dynamic";

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  await ensureSchema();
  const { id } = await params;
  const db = getDb();

  const book = await db.query.books.findFirst({ where: eq(books.id, id) });
  if (!book) notFound();

  const [bookBookmarks, bookSessions, allLists, memberships] = await Promise.all([
    db
      .select()
      .from(bookmarks)
      .where(eq(bookmarks.bookId, id))
      .orderBy(desc(bookmarks.createdAt)),
    db
      .select()
      .from(readingSessions)
      .where(eq(readingSessions.bookId, id))
      .orderBy(desc(readingSessions.sessionDate), desc(readingSessions.createdAt)),
    db.select().from(lists).orderBy(desc(lists.createdAt)),
    db.select().from(listBooks).where(eq(listBooks.bookId, id)),
  ]);

  return (
    <AppShell>
      <BookDetailClient
        book={book}
        bookmarks={bookBookmarks}
        sessions={bookSessions}
        allLists={allLists}
        memberListIds={memberships.map((m) => m.listId)}
      />
    </AppShell>
  );
}
