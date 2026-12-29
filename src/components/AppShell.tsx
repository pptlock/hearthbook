import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { signOut } from "@/auth";
import { ensureSchema, getDb } from "@/db";
import { books, lists, readingSessions } from "@/db/schema";
import { SidebarClient, type SidebarData } from "./SidebarClient";

export async function AppShell({ children }: { children: React.ReactNode }) {
  await ensureSchema();
  const db = getDb();

  const [allBooks, allLists, allSessions] = await Promise.all([
    db.select({ status: books.status }).from(books),
    db
      .select({ id: lists.id, name: lists.name, color: lists.color })
      .from(lists)
      .orderBy(desc(lists.createdAt)),
    db.select({ durationMinutes: readingSessions.durationMinutes }).from(readingSessions),
  ]);

  const counts: Record<string, number> = {};
  for (const b of allBooks) {
    counts[b.status] = (counts[b.status] || 0) + 1;
  }
  const totalMinutes = allSessions.reduce((acc, s) => acc + s.durationMinutes, 0);

  const data: SidebarData = {
    totalBooks: allBooks.length,
    counts,
    totalMinutes,
    lists: allLists,
  };

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F3EC]" />}>
      <SidebarClient data={data} signOutAction={handleSignOut}>
        {children}
      </SidebarClient>
    </Suspense>
  );
}
