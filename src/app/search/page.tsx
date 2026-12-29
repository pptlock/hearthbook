import { requireOwner } from "@/lib/auth-guard";
import { AppShell } from "@/components/AppShell";
import { SearchClient } from "@/components/SearchClient";

export const dynamic = "force-dynamic";

export default async function SearchPage() {
  await requireOwner();

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="pb-5 border-b border-[#E2D9CB]">
          <h1 className="font-serif text-3xl font-semibold text-[#1F1A17] tracking-tight">
            Find &amp; Add Books
          </h1>
          <p className="text-sm text-[#6B5E54] mt-1">
            Search live across Google Books &amp; Open Library, or add your own custom edition.
          </p>
        </div>
        <SearchClient />
      </div>
    </AppShell>
  );
}
