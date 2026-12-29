import { desc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, listBooks, lists } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { AppShell } from "@/components/AppShell";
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
    <AppShell>
      <div className="space-y-6">
        <div className="pb-5 border-b border-[#E2D9CB]">
          <h1 className="font-serif text-3xl font-semibold text-[#1F1A17] tracking-tight">
            Book Lists
          </h1>
          <p className="text-sm text-[#6B5E54] mt-1">
            Curate personal collections by mood, theme, or reading goals.
          </p>
        </div>
        <ListsClient lists={summaries} />
      </div>
    </AppShell>
  );
}
