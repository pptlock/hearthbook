import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const books = sqliteTable("books", {
  id: text("id").primaryKey(),
  externalId: text("external_id"),
  source: text("source").notNull().default("manual"), // 'google_books' | 'open_library' | 'manual'
  title: text("title").notNull(),
  authors: text("authors").notNull().default("Unknown Author"),
  description: text("description"),
  coverUrl: text("cover_url"), // Supports remote URL or compressed clipboard data:image/... URL
  pageCount: integer("page_count"),
  isbn: text("isbn"),
  publishedYear: text("published_year"),
  publisher: text("publisher"),
  status: text("status").notNull().default("want_to_read"), // 'read' | 'currently_reading' | 'want_to_read' | 'havent_read' | 'dnf' | custom
  rating: integer("rating"), // 1-5
  overallReviewHtml: text("overall_review_html"),
  startedAt: text("started_at"),
  finishedAt: text("finished_at"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const lists = sqliteTable("lists", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  color: text("color").notNull().default("#B45335"),
  createdAt: integer("created_at").notNull(),
});

export const listBooks = sqliteTable("list_books", {
  id: text("id").primaryKey(),
  listId: text("list_id")
    .notNull()
    .references(() => lists.id, { onDelete: "cascade" }),
  bookId: text("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  addedAt: integer("added_at").notNull(),
});

export const bookmarks = sqliteTable("bookmarks", {
  id: text("id").primaryKey(),
  bookId: text("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  chapterLabel: text("chapter_label").notNull(),
  pageNumber: integer("page_number"),
  quote: text("quote"),
  noteHtml: text("note_html").notNull(),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const readingSessions = sqliteTable("reading_sessions", {
  id: text("id").primaryKey(),
  bookId: text("book_id")
    .notNull()
    .references(() => books.id, { onDelete: "cascade" }),
  durationMinutes: integer("duration_minutes").notNull(),
  pagesRead: integer("pages_read"),
  sessionDate: text("session_date").notNull(), // YYYY-MM-DD
  note: text("note"),
  createdAt: integer("created_at").notNull(),
});

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
export type BookList = typeof lists.$inferSelect;
export type BookmarkEntry = typeof bookmarks.$inferSelect;
export type ReadingSession = typeof readingSessions.$inferSelect;
