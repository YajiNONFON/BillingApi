"use client";

import { X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * Fenêtre standard de l'application : feuille qui monte du bas sur mobile, dialogue centré sur ordinateur.
 * Sert aux fiches de détail (lecture) et aux petits formulaires de modification.
 */
export function DetailDialog({ open, onOpenChange, title, subtitle, leading, children, footer, className }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className={cn(
          "fixed inset-x-0 bottom-0 left-0 top-auto flex max-h-[92vh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none rounded-t-3xl p-0",
          "sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90vh] sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl",
          className,
        )}
      >
        <div className="relative flex shrink-0 items-center gap-3 border-b px-5 py-4">
          <span aria-hidden className="absolute left-1/2 top-2 h-1 w-9 -translate-x-1/2 rounded-full bg-border sm:hidden" />
          {leading}
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate font-display text-lg font-semibold">{title}</DialogTitle>
            {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <button
            onClick={() => onOpenChange(false)}
            aria-label="Fermer"
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex shrink-0 justify-end gap-2 border-t px-5 py-4 pb-safe">{footer}</div>}
      </DialogContent>
    </Dialog>
  );
}
