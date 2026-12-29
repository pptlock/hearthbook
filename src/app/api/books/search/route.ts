import { NextRequest, NextResponse } from "next/server";
import { requireOwnerApi } from "@/lib/auth-guard";
import { searchGoogleBooks, searchOpenLibrary } from "@/lib/book-search";

export async function GET(req: NextRequest) {
  const authorized = await requireOwnerApi();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = req.nextUrl.searchParams.get("q")?.trim();
  const source = req.nextUrl.searchParams.get("source") || "google";

  if (!q) {
    return NextResponse.json({ results: [] });
  }

  try {
    if (source === "openlibrary") {
      const results = await searchOpenLibrary(q);
      return NextResponse.json({ results, provider: "open_library" });
    }

    try {
      const results = await searchGoogleBooks(q);
      return NextResponse.json({ results, provider: "google_books" });
    } catch {
      // Automatic fallback to Open Library if Google Books rate-limits
      const results = await searchOpenLibrary(q);
      return NextResponse.json({ results, provider: "open_library" });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Search failed";
    return NextResponse.json({ error: message, results: [] }, { status: 500 });
  }
}
