"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { books, bookmarks, listBooks, lists, readingSessions } from "@/db/schema";
import { requireOwner } from "@/lib/auth-guard";
import { sanitizeRichText } from "@/lib/sanitize";

function newId() {
  return crypto.randomUUID();
}

export interface AddBookInput {
  externalId?: string | null;
  source?: "google_books" | "open_library" | "manual";
  title: string;
  authors: string;
  description?: string | null;
  coverUrl?: string | null;
  pageCount?: number | null;
  isbn?: string | null;
  publishedYear?: string | null;
  publisher?: string | null;
  status?: string;
}

export async function addBookAction(input: AddBookInput) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const now = Date.now();
  const id = newId();
  const status = input.status?.trim() || "want_to_read";

  await db.insert(books).values({
    id,
    externalId: input.externalId || null,
    source: input.source || "manual",
    title: input.title.trim() || "Untitled",
    authors: input.authors.trim() || "Unknown Author",
    description: input.description?.trim() || null,
    coverUrl: input.coverUrl?.trim() || null,
    pageCount: input.pageCount && input.pageCount > 0 ? input.pageCount : null,
    isbn: input.isbn?.trim() || null,
    publishedYear: input.publishedYear?.trim() || null,
    publisher: input.publisher?.trim() || null,
    status,
    startedAt: status === "currently_reading" ? new Date().toISOString().slice(0, 10) : null,
    finishedAt: status === "read" ? new Date().toISOString().slice(0, 10) : null,
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath("/");
  revalidatePath("/search");
  return { id };
}

export interface UpdateBookDetailsInput {
  id: string;
  title: string;
  authors: string;
  description?: string | null;
  coverUrl?: string | null;
  pageCount?: number | null;
  isbn?: string | null;
  publishedYear?: string | null;
  publisher?: string | null;
  status?: string;
  rating?: number | null;
  startedAt?: string | null;
  finishedAt?: string | null;
}

export async function updateBookDetailsAction(input: UpdateBookDetailsInput) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db
    .update(books)
    .set({
      title: input.title.trim() || "Untitled",
      authors: input.authors.trim() || "Unknown Author",
      description: input.description?.trim() || null,
      coverUrl: input.coverUrl?.trim() || null,
      pageCount: input.pageCount && input.pageCount > 0 ? input.pageCount : null,
      isbn: input.isbn?.trim() || null,
      publishedYear: input.publishedYear?.trim() || null,
      publisher: input.publisher?.trim() || null,
      status: input.status?.trim() || "want_to_read",
      rating: input.rating ?? null,
      startedAt: input.startedAt?.trim() || null,
      finishedAt: input.finishedAt?.trim() || null,
      updatedAt: Date.now(),
    })
    .where(eq(books.id, input.id));

  revalidatePath("/");
  revalidatePath(`/books/${input.id}`);
  revalidatePath("/lists");
}

export async function updateBookStatusAction(bookId: string, status: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const existing = await db.query.books.findFirst({
    where: eq(books.id, bookId),
  });
  if (!existing) return;

  const today = new Date().toISOString().slice(0, 10);
  const startedAt =
    status === "currently_reading" && !existing.startedAt ? today : existing.startedAt;
  const finishedAt = status === "read" && !existing.finishedAt ? today : existing.finishedAt;

  await db
    .update(books)
    .set({
      status: status.trim() || "want_to_read",
      startedAt,
      finishedAt,
      updatedAt: Date.now(),
    })
    .where(eq(books.id, bookId));

  revalidatePath("/");
  revalidatePath(`/books/${bookId}`);
}

export async function updateBookRatingAction(bookId: string, rating: number | null) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db
    .update(books)
    .set({
      rating,
      updatedAt: Date.now(),
    })
    .where(eq(books.id, bookId));

  revalidatePath("/");
  revalidatePath(`/books/${bookId}`);
}

export async function updateOverallReviewAction(bookId: string, html: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const clean = sanitizeRichText(html);
  await db
    .update(books)
    .set({
      overallReviewHtml: clean,
      updatedAt: Date.now(),
    })
    .where(eq(books.id, bookId));

  revalidatePath(`/books/${bookId}`);
}

export async function deleteBookAction(bookId: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db.delete(books).where(eq(books.id, bookId));
  revalidatePath("/");
  revalidatePath("/lists");
}

// Bookmarks / Chapter Notes
export async function addBookmarkAction(input: {
  bookId: string;
  chapterLabel: string;
  pageNumber?: number | null;
  quote?: string | null;
  noteHtml: string;
}) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const now = Date.now();
  const id = newId();
  await db.insert(bookmarks).values({
    id,
    bookId: input.bookId,
    chapterLabel: input.chapterLabel.trim() || "General Note",
    pageNumber: input.pageNumber && input.pageNumber > 0 ? input.pageNumber : null,
    quote: input.quote?.trim() || null,
    noteHtml: sanitizeRichText(input.noteHtml),
    createdAt: now,
    updatedAt: now,
  });

  revalidatePath(`/books/${input.bookId}`);
  return { id };
}

export async function updateBookmarkAction(input: {
  id: string;
  bookId: string;
  chapterLabel: string;
  pageNumber?: number | null;
  quote?: string | null;
  noteHtml: string;
}) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db
    .update(bookmarks)
    .set({
      chapterLabel: input.chapterLabel.trim() || "General Note",
      pageNumber: input.pageNumber && input.pageNumber > 0 ? input.pageNumber : null,
      quote: input.quote?.trim() || null,
      noteHtml: sanitizeRichText(input.noteHtml),
      updatedAt: Date.now(),
    })
    .where(eq(bookmarks.id, input.id));

  revalidatePath(`/books/${input.bookId}`);
}

export async function deleteBookmarkAction(id: string, bookId: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db.delete(bookmarks).where(eq(bookmarks.id, id));
  revalidatePath(`/books/${bookId}`);
}

// Reading Sessions
export async function addReadingSessionAction(input: {
  bookId: string;
  durationMinutes: number;
  pagesRead?: number | null;
  sessionDate: string;
  note?: string | null;
}) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const id = newId();
  await db.insert(readingSessions).values({
    id,
    bookId: input.bookId,
    durationMinutes: Math.max(1, Math.round(input.durationMinutes)),
    pagesRead: input.pagesRead && input.pagesRead > 0 ? input.pagesRead : null,
    sessionDate: input.sessionDate || new Date().toISOString().slice(0, 10),
    note: input.note?.trim() || null,
    createdAt: Date.now(),
  });

  revalidatePath("/");
  revalidatePath(`/books/${input.bookId}`);
  return { id };
}

export async function deleteReadingSessionAction(id: string, bookId: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db.delete(readingSessions).where(eq(readingSessions.id, id));
  revalidatePath("/");
  revalidatePath(`/books/${bookId}`);
}

// Lists
export async function createListAction(input: {
  name: string;
  description?: string | null;
  color?: string;
}) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const id = newId();
  await db.insert(lists).values({
    id,
    name: input.name.trim() || "Untitled List",
    description: input.description?.trim() || null,
    color: input.color || "#B45335",
    createdAt: Date.now(),
  });

  revalidatePath("/lists");
  return { id };
}

export async function deleteListAction(listId: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  await db.delete(lists).where(eq(lists.id, listId));
  revalidatePath("/lists");
}

export async function toggleBookInListAction(listId: string, bookId: string) {
  await requireOwner();
  await ensureSchema();
  const db = getDb();

  const existing = await db.query.listBooks.findFirst({
    where: and(eq(listBooks.listId, listId), eq(listBooks.bookId, bookId)),
  });

  if (existing) {
    await db.delete(listBooks).where(eq(listBooks.id, existing.id));
  } else {
    await db.insert(listBooks).values({
      id: newId(),
      listId,
      bookId,
      addedAt: Date.now(),
    });
  }

  revalidatePath("/lists");
  revalidatePath(`/lists/${listId}`);
  revalidatePath(`/books/${bookId}`);
}
