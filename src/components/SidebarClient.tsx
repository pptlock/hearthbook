"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BookOpen,
  BookmarkCheck,
  Clock,
  Compass,
  Library,
  ListChecks,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import { formatDuration } from "@/lib/statuses";

export interface SidebarData {
  totalBooks: number;
  counts: Record<string, number>;
  totalMinutes: number;
  lists: Array<{ id: string; name: string; color: string }>;
}

export function SidebarClient({
  data,
  signOutAction,
  children,
}: {
  data: SidebarData;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeShelf = pathname === "/" ? searchParams.get("shelf") || "all" : null;
  const [mobileOpen, setMobileOpen] = useState(false);

  const shelfItems = [
    { key: "all", label: "All Books", count: data.totalBooks, icon: Library },
    {
      key: "currently_reading",
      label: "Currently Reading",
      count: data.counts.currently_reading || 0,
      icon: BookOpen,
    },
    {
      key: "want_to_read",
      label: "Want to Read",
      count: data.counts.want_to_read || 0,
      icon: Compass,
    },
    {
      key: "read",
      label: "Read",
      count: data.counts.read || 0,
      icon: BookmarkCheck,
    },
    {
      key: "havent_read",
      label: "Haven't Read",
      count: data.counts.havent_read || 0,
      icon: Library,
    },
  ];

  const navContent = (
    <div className="flex flex-col h-full bg-[#EFE9DF] border-r border-[#E2D9CB] text-[#1F1A17]">
      {/* Brand */}
      <div className="px-5 h-16 flex items-center justify-between border-b border-[#E2D9CB]">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5"
        >
          <div className="w-8 h-8 rounded-lg bg-[#9E472A] text-[#FCFBF8] flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-serif text-lg font-semibold tracking-tight">
            Hearthbook
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#6B5E54] hover:bg-[#E2D9CB]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary Action */}
      <div className="p-4">
        <Link
          href="/search"
          onClick={() => setMobileOpen(false)}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-medium transition-colors ${
            pathname === "/search"
              ? "bg-[#9E472A] text-[#FCFBF8]"
              : "bg-[#1F1A17] hover:bg-[#342C27] text-[#FCFBF8]"
          }`}
        >
          <Plus className="w-4 h-4" />
          Find &amp; Add Books
        </Link>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-6">
        <div>
          <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#96887C]">
            Shelves
          </p>
          <nav className="space-y-0.5">
            {shelfItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeShelf === item.key;
              const href = item.key === "all" ? "/" : `/?shelf=${item.key}`;
              return (
                <Link
                  key={item.key}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-[#FCFBF8] text-[#1F1A17] font-medium shadow-2xs border border-[#E2D9CB]"
                      : "text-[#574C43] hover:bg-[#E6DFD3] hover:text-[#1F1A17]"
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon className="w-4 h-4 shrink-0 text-[#85766A]" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="text-xs font-mono text-[#96887C] ml-2">
                    {item.count}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div>
          <div className="px-3 mb-1.5 flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#96887C]">
              Book Lists
            </p>
            <Link
              href="/lists"
              onClick={() => setMobileOpen(false)}
              className="text-[11px] font-medium text-[#9E472A] hover:underline"
            >
              Manage
            </Link>
          </div>
          <nav className="space-y-0.5">
            <Link
              href="/lists"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                pathname === "/lists"
                  ? "bg-[#FCFBF8] text-[#1F1A17] font-medium shadow-2xs border border-[#E2D9CB]"
                  : "text-[#574C43] hover:bg-[#E6DFD3] hover:text-[#1F1A17]"
              }`}
            >
              <ListChecks className="w-4 h-4 shrink-0 text-[#85766A]" />
              <span>All Lists</span>
            </Link>
            {data.lists.map((list) => {
              const isActive = pathname === `/lists/${list.id}`;
              return (
                <Link
                  key={list.id}
                  href={`/lists/${list.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-[#FCFBF8] text-[#1F1A17] font-medium shadow-2xs border border-[#E2D9CB]"
                      : "text-[#574C43] hover:bg-[#E6DFD3] hover:text-[#1F1A17]"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: list.color }}
                  />
                  <span className="truncate">{list.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Footer Stats + Sign Out */}
      <div className="p-4 border-t border-[#E2D9CB] space-y-3">
        <div className="flex items-center justify-between text-xs text-[#6B5E54] px-1">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#3D5A45]" />
            Time read
          </span>
          <span className="font-mono font-medium text-[#1F1A17]">
            {formatDuration(data.totalMinutes)}
          </span>
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[#6B5E54] hover:bg-[#E6DFD3] hover:text-[#1F1A17] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F3EC]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F1A17]/40 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header Bar */}
        <header className="lg:hidden h-14 px-4 border-b border-[#E2D9CB] bg-[#EFE9DF] flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-[#1F1A17] hover:bg-[#E2D9CB]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <Link href="/" className="font-serif text-lg font-semibold text-[#1F1A17]">
            Hearthbook
          </Link>
          <Link
            href="/search"
            className="p-2 -mr-2 rounded-lg text-[#9E472A] hover:bg-[#E2D9CB]"
            aria-label="Add book"
          >
            <Plus className="w-5 h-5" />
          </Link>
        </header>

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
