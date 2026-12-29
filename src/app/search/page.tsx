import { requireOwner } from "@/lib/auth-guard";
import { AppNav } from "@/components/AppNav";
import { SearchClient } from "@/components/SearchClient";

export const dynamic = "force-dynamic";

export default async function SearchPage() {
  await requireOwner();

  return (
    <div className="min-h-screen flex flex-col">
      <AppNav active="search" />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="mb-6">
          <h1 className="font-serif text-3xl font-bold text-[#2C221E] tracking-tight">
            Find Books
          </h1>
          <p className="text-sm text-[#6E5D53] mt-1">
            Search live across Google Books &amp; Open Library, or add your own custom edition.
          </p>
        </div>
        <SearchClient />
      </main>
    </div>
  );
}
