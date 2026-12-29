import Link from "next/link";
import { BookOpen, Library, ListChecks, LogOut, Search } from "lucide-react";
import { signOut } from "@/auth";

export function AppNav({ active }: { active: "shelf" | "search" | "lists" }) {
  const linkClass = (isActive: boolean) =>
    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
      isActive
        ? "bg-[#2C221E] text-[#FAF6F0]"
        : "text-[#5C4B42] hover:bg-[#EDE4D7] hover:text-[#2C221E]"
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-[#E4D9C8] bg-[#FAF6F0]/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#B45335] text-[#FAF6F0] flex items-center justify-center shadow-xs group-hover:bg-[#9C442A] transition-colors">
            <BookOpen className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight text-[#2C221E]">
            Hearthbook
          </span>
        </Link>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link href="/" className={linkClass(active === "shelf")}>
            <Library className="w-4 h-4" />
            <span className="hidden sm:inline">My Shelf</span>
          </Link>
          <Link href="/search" className={linkClass(active === "search")}>
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">Find Books</span>
          </Link>
          <Link href="/lists" className={linkClass(active === "lists")}>
            <ListChecks className="w-4 h-4" />
            <span className="hidden sm:inline">Lists</span>
          </Link>

          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              title="Sign out"
              className="ml-1 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-[#6E5D53] hover:bg-[#EDE4D7] hover:text-[#2C221E] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden md:inline">Sign out</span>
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
