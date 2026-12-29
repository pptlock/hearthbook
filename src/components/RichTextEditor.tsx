"use client";

import { useEffect, useState } from "react";
import { Extension } from "@tiptap/core";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import { TextStyle } from "@tiptap/extension-text-style";
import Color from "@tiptap/extension-color";
import Highlight from "@tiptap/extension-highlight";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Highlighter,
  Maximize2,
  Minimize2,
  Undo2,
  Redo2,
  RemoveFormatting,
} from "lucide-react";

// Custom FontSize extension built on TextStyle
const FontSize = Extension.create({
  name: "fontSize",
  addOptions() {
    return {
      types: ["textStyle"],
    };
  },
  addGlobalAttributes() {
    return [
      {
        types: this.options.types,
        attributes: {
          fontSize: {
            default: null,
            parseHTML: (element) => element.style.fontSize || null,
            renderHTML: (attributes) => {
              if (!attributes.fontSize) return {};
              return { style: `font-size: ${attributes.fontSize}` };
            },
          },
        },
      },
    ];
  },
});

const TEXT_COLORS = [
  { label: "Espresso", value: "#2C221E" },
  { label: "Terracotta", value: "#B45335" },
  { label: "Sage", value: "#4F6F58" },
  { label: "Ochre", value: "#B87A1E" },
  { label: "Plum", value: "#7A5C75" },
  { label: "Slate Blue", value: "#3B5B78" },
  { label: "Crimson", value: "#9E2A2B" },
];

const TEXT_SIZES = [
  { label: "Small (14px)", value: "14px" },
  { label: "Normal (16px)", value: "16px" },
  { label: "Medium (18px)", value: "18px" },
  { label: "Large (22px)", value: "22px" },
  { label: "XL (26px)", value: "26px" },
];

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write your thoughts freely...",
  defaultExpanded = false,
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  defaultExpanded?: boolean;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextStyle,
      FontSize,
      Color,
      Highlight.configure({ multicolor: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: `hearth-prose px-5 py-4 focus:outline-none transition-all ${
          expanded ? "min-h-[520px]" : "min-h-[280px]"
        }`,
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] min-h-[320px] animate-pulse" />
    );
  }

  const btnClass = (active: boolean) =>
    `p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
      active
        ? "bg-[#2C221E] text-[#FAF6F0]"
        : "text-[#5C4B42] hover:bg-[#EDE4D7] hover:text-[#2C221E]"
    }`;

  const currentHeading = editor.isActive("heading", { level: 1 })
    ? "h1"
    : editor.isActive("heading", { level: 2 })
      ? "h2"
      : editor.isActive("heading", { level: 3 })
        ? "h3"
        : "p";

  const currentSize =
    (editor.getAttributes("textStyle")?.fontSize as string | undefined) || "16px";

  return (
    <div className="rounded-2xl border border-[#E4D9C8] bg-[#FFFDF9] shadow-xs overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 px-3 py-2.5 border-b border-[#E4D9C8] bg-[#F6EFE5]">
        {/* Heading Selector */}
        <select
          aria-label="Heading level"
          value={currentHeading}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "p") editor.chain().focus().setParagraph().run();
            if (v === "h1") editor.chain().focus().toggleHeading({ level: 1 }).run();
            if (v === "h2") editor.chain().focus().toggleHeading({ level: 2 }).run();
            if (v === "h3") editor.chain().focus().toggleHeading({ level: 3 }).run();
          }}
          className="px-2 py-1 rounded-lg border border-[#E4D9C8] bg-[#FFFDF9] text-xs font-medium text-[#2C221E] focus:outline-none cursor-pointer"
        >
          <option value="p">Normal</option>
          <option value="h1">Heading 1</option>
          <option value="h2">Heading 2</option>
          <option value="h3">Heading 3</option>
        </select>

        {/* Text Size Selector */}
        <select
          aria-label="Text size"
          value={currentSize}
          onChange={(e) => {
            const size = e.target.value;
            if (size === "16px") {
              editor.chain().focus().setMark("textStyle", { fontSize: null }).run();
            } else {
              editor.chain().focus().setMark("textStyle", { fontSize: size }).run();
            }
          }}
          className="px-2 py-1 rounded-lg border border-[#E4D9C8] bg-[#FFFDF9] text-xs font-medium text-[#2C221E] focus:outline-none cursor-pointer"
        >
          {TEXT_SIZES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="w-px h-5 bg-[#DFD2C0] mx-0.5" />

        {/* Formatting */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive("bold"))}
          title="Bold"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive("italic"))}
          title="Italic"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={btnClass(editor.isActive("underline"))}
          title="Underline"
        >
          <UnderlineIcon className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={btnClass(editor.isActive("strike"))}
          title="Strikethrough"
        >
          <Strikethrough className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHighlight().run()}
          className={btnClass(editor.isActive("highlight"))}
          title="Highlight"
        >
          <Highlighter className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[#DFD2C0] mx-0.5" />

        {/* Text Color Swatches */}
        <div className="flex items-center gap-1 px-1" title="Text color">
          {TEXT_COLORS.map((c) => {
            const active = editor.isActive("textStyle", { color: c.value });
            return (
              <button
                key={c.value}
                type="button"
                onClick={() => editor.chain().focus().setColor(c.value).run()}
                title={c.label}
                className={`w-4 h-4 rounded-full border transition-transform cursor-pointer ${
                  active
                    ? "scale-125 border-[#2C221E] ring-1 ring-[#2C221E]"
                    : "border-[#D4C4AE] hover:scale-110"
                }`}
                style={{ backgroundColor: c.value }}
              />
            );
          })}
        </div>

        <div className="w-px h-5 bg-[#DFD2C0] mx-0.5" />

        {/* Lists & Quote */}
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive("bulletList"))}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive("orderedList"))}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive("blockquote"))}
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </button>

        <div className="w-px h-5 bg-[#DFD2C0] mx-0.5" />

        <button
          type="button"
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          className={btnClass(false)}
          title="Clear formatting"
        >
          <RemoveFormatting className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className={btnClass(false)}
          title="Undo"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className={btnClass(false)}
          title="Redo"
        >
          <Redo2 className="w-4 h-4" />
        </button>

        <div className="flex-1" />

        {/* Expand / Spacious mode toggle */}
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#5C4B42] hover:bg-[#EDE4D7] cursor-pointer"
          title={expanded ? "Compact height" : "Expand writing space"}
        >
          {expanded ? (
            <>
              <Minimize2 className="w-3.5 h-3.5" />
              Compact
            </>
          ) : (
            <>
              <Maximize2 className="w-3.5 h-3.5" />
              More Space
            </>
          )}
        </button>
      </div>

      {/* Spacious Writing Area */}
      <EditorContent editor={editor} />
    </div>
  );
}
