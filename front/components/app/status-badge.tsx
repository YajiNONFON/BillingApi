import { cn } from "@/lib/utils";
import type { StatusMeta, Tone } from "@/lib/labels";

const TONES: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-info/12 text-info",
  success: "bg-success/12 text-success",
  warning: "bg-warning/20 text-foreground",
  danger: "bg-destructive/12 text-destructive",
  petrol: "bg-petrol/12 text-petrol",
};

export function StatusBadge({ meta, className }: { meta: StatusMeta | undefined; className?: string }) {
  if (!meta) return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium",
        TONES[meta.tone],
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden />
      {meta.label}
    </span>
  );
}
