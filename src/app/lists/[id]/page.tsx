import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { ensureSchema, getDb } from "@/db";
import { books, listBooks, lists } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { toggleBookInListAction } from "@/lib/actions";
import { AppNav } from "@/components/AppNav";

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
    <div className="min-h-screen flex flex-col">
      <AppNav active="lists" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <Link
            href="/lists"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E5D53] hover:text-[#2C221E] mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Lists
          </Link>
          <div className="flex items-center gap-3">
            <span
              className="w-4 h-4 rounded-full shrink-0"
              style={{ backgroundColor: list.color }}
            />
            <h1 className="font-serif text-3xl font-bold text-[#2C221E]">
              {list.name}
            </h1>
          </div>
          {list.description && (
            <p className="text-sm text-[#6E5D53] mt-1">{list.description}</p>
          )}
        </div>

        {/* Books in this list */}
        <section className="space-y-4">
          <h2 className="font-serif text-xl font-semibold text-[#2C221E]">
            In This List ({inList.length})
          </h2>
          {inList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D4C4AE] bg-[#FFFDF9] p-8 text-center text-sm text-[#6E5D53]">
              No books in this list yet. Add any book from your shelf below.
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {inList.map((book) => (
                <div
                  key={book.id}
                  className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] overflow-hidden flex flex-col"
                >
                  <Link href={`/books/${book.id}`} className="aspect-[2/3] bg-[#EFE7DA] block">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full p-3 flex items-center justify-center text-center font-serif text-sm text-[#2C221E]">
                        {book.title}
                      </div>
                    )}
                  </Link>
                  <div className="p-3 flex-1 flex flex-col justify-between gap-2">
                    <Link
                      href={`/books/${book.id}`}
                      className="font-serif text-sm font-semibold text-[#2C221E] line-clamp-2 hover:text-[#B45335]"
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
                        className="w-full inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#F3ECE1] hover:bg-[#E4D9C8] text-xs text-[#5C4B42] cursor-pointer"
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
          <section className="space-y-4 pt-4 border-t border-[#E4D9C8]">
            <h2 className="font-serif text-lg font-semibold text-[#2C221E]">
              Add Books from Your Shelf
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {notInList.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-[#E4D9C8] bg-[#FFFDF9] p-3"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-semibold text-[#2C221E] truncate">
                      {book.title}
                    </p>
                    <p className="text-xs text-[#6E5D53] truncate">{book.authors}</p>
                  </div>
                  <form
                    action={async () => {
                      "use server";
                      await toggleBookInListAction(list.id, book.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-xs font-medium shrink-0 cursor-pointer"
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
      </main>
    </div>
  );
}
