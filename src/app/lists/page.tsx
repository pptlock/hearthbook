import { desc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, listBooks, lists } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { AppNav } from "@/components/AppNav";
import { ListsClient, type ListSummary } from "@/components/ListsClient";

export const dynamic = "force-dynamic";

export default async function ListsPage() {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const [allLists, allListBooks, allBooks] = await Promise.all([
    db.select().from(lists).orderBy(desc(lists.createdAt)),
    db.select().from(listBooks),
    db.select().from(books),
  ]);

  const bookMap = new Map(allBooks.map((b) => [b.id, b]));
  const summaries: ListSummary[] = allLists.map((l) => {
    const entries = allListBooks.filter((lb) => lb.listId === l.id);
    const covers = entries
      .map((e) => bookMap.get(e.bookId)?.coverUrl ?? null)
      .slice(0, 4);
    return {
      ...l,
      bookCount: entries.length,
      covers,
    };
  });

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav active="lists" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-[#2C221E] tracking-tight">
            Book Lists
          </h1>
          <p className="text-sm text-[#6E5D53] mt-1">
            Curate personal collections by mood, theme, or reading goals.
          </p>
        </div>
        <ListsClient lists={summaries} />
      </main>
    </div>
  );
}
