export const DEFAULT_STATUSES = [
  {
    value: "currently_reading",
    label: "Currently Reading",
    bg: "bg-[#C68B33]/15",
    text: "text-[#8C5B12]",
    border: "border-[#C68B33]/30",
    dot: "bg-[#C68B33]",
  },
  {
    value: "want_to_read",
    label: "Want to Read",
    bg: "bg-[#7A5C75]/15",
    text: "text-[#5D4158]",
    border: "border-[#7A5C75]/30",
    dot: "bg-[#7A5C75]",
  },
  {
    value: "read",
    label: "Read",
    bg: "bg-[#4F6F58]/15",
    text: "text-[#36523E]",
    border: "border-[#4F6F58]/30",
    dot: "bg-[#4F6F58]",
  },
  {
    value: "havent_read",
    label: "Haven't Read",
    bg: "bg-[#5F6B76]/15",
    text: "text-[#424D57]",
    border: "border-[#5F6B76]/30",
    dot: "bg-[#5F6B76]",
  },
  {
    value: "dnf",
    label: "Paused / DNF",
    bg: "bg-[#B45335]/12",
    text: "text-[#8B3A21]",
    border: "border-[#B45335]/30",
    dot: "bg-[#B45335]",
  },
] as const;

export function getStatusMeta(status: string) {
  const found = DEFAULT_STATUSES.find((s) => s.value === status);
  if (found) return found;
  return {
    value: status,
    label: status
      .split(/[_-]+/)
      .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : ""))
      .join(" "),
    bg: "bg-[#E4D9C8]/50",
    text: "text-[#4D3F37]",
    border: "border-[#D4C4AE]",
    dot: "bg-[#8A7566]",
  };
}

export function formatDuration(totalMinutes: number): string {
  if (!totalMinutes || totalMinutes <= 0) return "0m";
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}
