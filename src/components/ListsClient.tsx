"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { ListChecks, Plus, Trash2 } from "lucide-react";
import type { BookList } from "@/db/schema";
import { createListAction, deleteListAction } from "@/lib/actions";

const LIST_COLORS = [
  "#B45335",
  "#4F6F58",
  "#C68B33",
  "#7A5C75",
  "#3B5B78",
  "#6E5D53",
];

export interface ListSummary extends BookList {
  bookCount: number;
  covers: (string | null)[];
}

export function ListsClient({ lists }: { lists: ListSummary[] }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(LIST_COLORS[0]);
  const [isPending, startTransition] = useTransition();

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    startTransition(async () => {
      await createListAction({ name, description, color });
      setName("");
      setDescription("");
    });
  };

  return (
    <div className="space-y-8">
      {/* Create New List */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-5 space-y-4 shadow-xs"
      >
        <h2 className="font-serif text-lg font-bold text-[#2C221E]">
          Create a New Book List
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Cozy Winter Reads, 2026 Favorites"
            className="px-3.5 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
          />
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="px-3.5 py-2 rounded-xl border border-[#E4D9C8] bg-[#FAF6F0] text-sm focus:outline-none focus:border-[#B45335]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6E5D53]">Badge color:</span>
            {LIST_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                  color === c ? "scale-125 ring-2 ring-[#2C221E]" : ""
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#2C221E] hover:bg-[#3D302B] text-[#FAF6F0] text-sm font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create List
          </button>
        </div>
      </form>

      {/* Lists Grid */}
      {lists.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4C4AE] bg-[#FFFDF9] p-12 text-center space-y-2">
          <ListChecks className="w-9 h-9 mx-auto text-[#B45335]/70" />
          <p className="font-serif text-lg font-semibold text-[#2C221E]">
            No custom lists yet
          </p>
          <p className="text-sm text-[#6E5D53]">
            Create curated lists for genres, moods, yearly favorites, or re-reads.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {lists.map((list) => (
            <div
              key={list.id}
              className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] p-5 flex flex-col justify-between gap-4 hover:border-[#C97B4B] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/lists/${list.id}`} className="group flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: list.color }}
                      />
                      <h3 className="font-serif text-lg font-bold text-[#2C221E] group-hover:text-[#B45335] transition-colors">
                        {list.name}
                      </h3>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      startTransition(async () => {
                        await deleteListAction(list.id);
                      })
                    }
                    className="p-1.5 rounded-lg text-[#8A7566] hover:text-[#B45335] hover:bg-[#F3ECE1] cursor-pointer"
                    title="Delete list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {list.description && (
                  <p className="text-xs text-[#6E5D53] mt-1.5 line-clamp-2">
                    {list.description}
                  </p>
                )}
              </div>

              <Link
                href={`/lists/${list.id}`}
                className="flex items-center justify-between pt-3 border-t border-[#EFE7DA]"
              >
                <div className="flex -space-x-2">
                  {list.covers.slice(0, 4).map((cov, idx) => (
                    <div
                      key={idx}
                      className="w-8 h-11 rounded-md border border-[#FFFDF9] bg-[#EFE7DA] overflow-hidden shadow-xs"
                    >
                      {cov && (
                        <img
                          src={cov}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
                <span className="text-xs font-medium text-[#5C4B42]">
                  {list.bookCount} {list.bookCount === 1 ? "book" : "books"} &rarr;
                </span>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
