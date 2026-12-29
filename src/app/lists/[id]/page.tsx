import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { ensureSchema, getDb } from "@/db";
import { books, listBooks, lists } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { toggleBookInListAction } from "@/lib/actions";
import { AppShell } from "@/components/AppShell";

export const dynamic = "force-dynamic";

export default async function ListDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwner();
  await ensureSchema();
  const { id } = await params;
  const db = getDb();

  const list = await db.query.lists.findFirst({ where: eq(lists.id, id) });
  if (!list) notFound();

  const [memberships, allBooks] = await Promise.all([
    db.select().from(listBooks).where(eq(listBooks.listId, id)),
    db.select().from(books),
  ]);

  const memberIds = new Set(memberships.map((m) => m.bookId));
  const inList = allBooks.filter((b) => memberIds.has(b.id));
  const notInList = allBooks.filter((b) => !memberIds.has(b.id));

  return (
    <AppShell>
      <div className="space-y-8">
        <div className="pb-5 border-b border-[#E2D9CB]">
          <Link
            href="/lists"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B5E54] hover:text-[#1F1A17] mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Lists
          </Link>
          <div className="flex items-center gap-3">
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0"
              style={{ backgroundColor: list.color }}
            />
            <h1 className="font-serif text-3xl font-semibold text-[#1F1A17] tracking-tight">
              {list.name}
            </h1>
          </div>
          {list.description && (
            <p className="text-sm text-[#6B5E54] mt-1">{list.description}</p>
          )}
        </div>

        {/* Books in this list */}
        <section className="space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#96887C]">
            In This List ({inList.length})
          </h2>
          {inList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D6CBB9] bg-[#FCFBF8] p-10 text-center text-sm text-[#6B5E54]">
              No books in this list yet. Add any book from your shelf below.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
              {inList.map((book) => (
                <div key={book.id} className="flex flex-col">
                  <Link
                    href={`/books/${book.id}`}
                    className="aspect-[2/3] rounded-md bg-[#EAE2D6] overflow-hidden book-cover-shadow block"
                  >
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-3 flex items-center justify-center text-center font-serif text-sm text-[#1F1A17]">
                        {book.title}
                      </div>
                    )}
                  </Link>
                  <div className="mt-2.5 flex-1 flex flex-col justify-between gap-2">
                    <Link
                      href={`/books/${book.id}`}
                      className="font-serif text-sm font-semibold text-[#1F1A17] line-clamp-2 hover:text-[#9E472A]"
                    >
                      {book.title}
                    </Link>
                    <form
                      action={async () => {
                        "use server";
                        await toggleBookInListAction(list.id, book.id);
                      }}
                    >
                      <button
                        type="submit"
                        className="w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#EFE9DF] hover:bg-[#E2D9CB] text-xs text-[#574C43] cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        Remove
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Add from shelf */}
        {notInList.length > 0 && (
          <section className="space-y-4 pt-6 border-t border-[#E2D9CB]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#96887C]">
              Add Books from Your Shelf
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {notInList.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E2D9CB] bg-[#FCFBF8] p-3"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-semibold text-[#1F1A17] truncate">
                      {book.title}
                    </p>
                    <p className="text-xs text-[#6B5E54] truncate">{book.authors}</p>
                  </div>
                  <form
                    action={async () => {
                      "use server";
                      await toggleBookInListAction(list.id, book.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1F1A17] hover:bg-[#342C27] text-[#FCFBF8] text-xs font-medium shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      Add
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
