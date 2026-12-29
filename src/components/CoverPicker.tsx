"use client";

import { useCallback, useRef, useState } from "react";
import { ClipboardPaste, ImagePlus, Trash2, Link2 } from "lucide-react";

async function compressImageToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxWidth = 520;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      // WebP produces very small cozy cover thumbnails; fallback to JPEG
      const webp = canvas.toDataURL("image/webp", 0.82);
      if (webp.startsWith("data:image/webp")) {
        resolve(webp);
      } else {
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image"));
    };
    img.src = objectUrl;
  });
}

export function CoverPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (next: string | null) => void;
}) {
  const [urlInput, setUrlInput] = useState(value && !value.startsWith("data:") ? value : "");
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageBlob = useCallback(
    async (blob: Blob) => {
      try {
        const dataUrl = await compressImageToDataUrl(blob);
        onChange(dataUrl);
        setUrlInput("");
        setPasteHint("Cover image pasted and compressed!");
        setTimeout(() => setPasteHint(null), 3000);
      } catch {
        setPasteHint("Could not process that image.");
      }
    },
    [onChange]
  );

  const handlePasteEvent = useCallback(
    async (e: React.ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const blob = item.getAsFile();
          if (blob) await handleImageBlob(blob);
          return;
        }
      }
    },
    [handleImageBlob]
  );

  const handleClipboardButton = async () => {
    try {
      if (!navigator.clipboard?.read) {
        setPasteHint("Press Ctrl+V / Cmd+V inside the box to paste an image.");
        return;
      }
      const clipboardItems = await navigator.clipboard.read();
      for (const item of clipboardItems) {
        const imageType = item.types.find((t) => t.startsWith("image/"));
        if (imageType) {
          const blob = await item.getType(imageType);
          await handleImageBlob(blob);
          return;
        }
      }
      setPasteHint("No image found in clipboard. Copy a photo first, then paste.");
    } catch {
      setPasteHint("Click inside the cover box and press Ctrl+V / Cmd+V to paste.");
    }
  };

  return (
    <div className="space-y-3" onPaste={handlePasteEvent}>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        <div
          tabIndex={0}
          className="w-28 h-40 shrink-0 rounded-xl border-2 border-dashed border-[#D4C4AE] bg-[#F3ECE1] flex flex-col items-center justify-center overflow-hidden focus:outline-none focus:border-[#B45335] transition-colors relative group"
          title="Click here and press Ctrl+V / Cmd+V to paste a cover image"
        >
          {value ? (
            <>
              <img
                src={value}
                alt="Book cover preview"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  onChange(null);
                  setUrlInput("");
                }}
                className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-[#2C221E]/80 text-[#FAF6F0] opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                title="Remove cover"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <div className="p-2 text-center text-[11px] text-[#6E5D53]">
              <ClipboardPaste className="w-5 h-5 mx-auto mb-1 text-[#B45335]" />
              Click &amp; Ctrl+V to paste photo
            </div>
          )}
        </div>

        <div className="flex-1 w-full space-y-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleClipboardButton}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#B45335]/10 hover:bg-[#B45335]/20 text-[#9C442A] text-xs font-medium transition-colors cursor-pointer"
            >
              <ClipboardPaste className="w-3.5 h-3.5" />
              Paste from Clipboard
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EDE4D7] hover:bg-[#E4D9C8] text-[#2C221E] text-xs font-medium transition-colors cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5" />
              Upload Photo
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) await handleImageBlob(file);
              }}
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Link2 className="w-3.5 h-3.5 text-[#8A7566] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => {
                  setUrlInput(e.target.value);
                  onChange(e.target.value.trim() || null);
                }}
                placeholder="Or paste an image URL..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-[#E4D9C8] bg-[#FFFDF9] text-xs text-[#2C221E] placeholder:text-[#A39286] focus:outline-none focus:border-[#B45335]"
              />
            </div>
          </div>

          <p className="text-[11px] text-[#6E5D53]">
            {pasteHint ||
              "Tip: Copy any photo/screenshot to your clipboard and press Ctrl+V (or Cmd+V) here. Saved locally in your library."}
          </p>
        </div>
      </div>
    </div>
  );
}
