export interface ExternalBookResult {
  externalId: string;
  source: "google_books" | "open_library";
  title: string;
  authors: string;
  description: string | null;
  coverUrl: string | null;
  pageCount: number | null;
  isbn: string | null;
  publishedYear: string | null;
  publisher: string | null;
}

interface GoogleBooksVolume {
  id: string;
  volumeInfo?: {
    title?: string;
    authors?: string[];
    description?: string;
    pageCount?: number;
    publishedDate?: string;
    publisher?: string;
    industryIdentifiers?: Array<{ type?: string; identifier?: string }>;
    imageLinks?: {
      thumbnail?: string;
      smallThumbnail?: string;
    };
  };
}

interface OpenLibraryDoc {
  key?: string;
  title?: string;
  author_name?: string[];
  cover_i?: number;
  number_of_pages_median?: number;
  first_publish_year?: number;
  publisher?: string[];
  isbn?: string[];
}

function upgradeToHttps(url?: string | null): string | null {
  if (!url) return null;
  return url.replace(/^http:\/\//i, "https://");
}

export async function searchGoogleBooks(query: string): Promise<ExternalBookResult[]> {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY?.trim();
  const params = new URLSearchParams({
    q: query,
    maxResults: "16",
    printType: "books",
  });
  if (apiKey) {
    params.set("key", apiKey);
  }

  const res = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`Google Books API error: ${res.status}`);
  }

  const data = (await res.json()) as { items?: GoogleBooksVolume[] };
  const items = data.items ?? [];

  return items.map((item) => {
    const info = item.volumeInfo ?? {};
    const isbn13 = info.industryIdentifiers?.find((i) => i.type === "ISBN_13")?.identifier;
    const isbn10 = info.industryIdentifiers?.find((i) => i.type === "ISBN_10")?.identifier;
    const rawCover = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || null;
    // Remove curl edge effect from Google Books covers for cleaner look
    const cleanCover = rawCover ? upgradeToHttps(rawCover.replace("&edge=curl", "")) : null;

    return {
      externalId: `gb:${item.id}`,
      source: "google_books",
      title: info.title || "Untitled",
      authors: info.authors?.join(", ") || "Unknown Author",
      description: info.description || null,
      coverUrl: cleanCover,
      pageCount: info.pageCount ?? null,
      isbn: isbn13 || isbn10 || null,
      publishedYear: info.publishedDate ? info.publishedDate.slice(0, 4) : null,
      publisher: info.publisher || null,
    };
  });
}

export async function searchOpenLibrary(query: string): Promise<ExternalBookResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: "16",
  });

  const res = await fetch(`https://openlibrary.org/search.json?${params.toString()}`, {
    next: { revalidate: 0 },
  });

  if (!res.ok) {
    throw new Error(`Open Library API error: ${res.status}`);
  }

  const data = (await res.json()) as { docs?: OpenLibraryDoc[] };
  const docs = data.docs ?? [];

  return docs.map((doc, idx) => {
    const coverUrl = doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
      : doc.isbn?.[0]
        ? `https://covers.openlibrary.org/b/isbn/${doc.isbn[0]}-L.jpg`
        : null;

    return {
      externalId: `ol:${doc.key || idx}`,
      source: "open_library",
      title: doc.title || "Untitled",
      authors: doc.author_name?.join(", ") || "Unknown Author",
      description: null,
      coverUrl,
      pageCount: doc.number_of_pages_median ?? null,
      isbn: doc.isbn?.[0] || null,
      publishedYear: doc.first_publish_year ? String(doc.first_publish_year) : null,
      publisher: doc.publisher?.[0] || null,
    };
  });
}
