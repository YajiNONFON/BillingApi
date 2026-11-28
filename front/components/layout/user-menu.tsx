"use client";

import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronDown, Download, LogOut, Moon, Settings, Sun } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/hooks/use-auth";
import { useInstall } from "@/lib/hooks/use-install";
import { initials } from "@/lib/utils";
import { IOSInstallSheet } from "@/components/pwa/install-prompt";
import { useState } from "react";

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-full bg-primary font-display text-xs font-semibold text-primary-foreground ${className}`}
    >
      {initials(name)}
    </span>
  );
}

export function UserMenu({ compact = false, chevron = false }: { compact?: boolean; chevron?: boolean }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { canPrompt, needsIOSInstructions, promptInstall } = useInstall();
  const [iosOpen, setIosOpen] = useState(false);

  if (!user) return null;
  const fullName = `${user.firstName} ${user.lastName}`;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          className={
            compact
              ? "flex items-center gap-1.5 rounded-full outline-offset-2"
              : "flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-muted"
          }
          aria-label="Menu du compte"
        >
          <Avatar name={fullName} className={compact ? "size-10" : "size-9"} />
          {compact && chevron && <ChevronDown className="size-4 text-muted-foreground" aria-hidden />}
          {!compact && (
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{fullName}</span>
              <span className="block truncate text-xs opacity-60">{user.companyName}</span>
            </span>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align={compact ? "end" : "start"} side={compact ? "bottom" : "top"} className="w-60">
          <DropdownMenuLabel className="font-normal">
            <span className="block truncate text-sm font-medium">{fullName}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => router.push("/settings")}><Settings /> Paramètres</DropdownMenuItem>
          <DropdownMenuItem onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <Sun /> : <Moon />}
            {resolvedTheme === "dark" ? "Thème clair" : "Thème sombre"}
          </DropdownMenuItem>
          {(canPrompt || needsIOSInstructions) && (
            <DropdownMenuItem
              onClick={async () => {
                if (canPrompt) await promptInstall();
                else setIosOpen(true);
              }}
            >
              <Download /> Installer l’application
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={async () => {
              await logout();
              toast.success("Vous êtes déconnecté");
              router.replace("/login");
            }}
          >
            <LogOut /> Se déconnecter
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <IOSInstallSheet open={iosOpen} onOpenChange={setIosOpen} />
    </>
  );
}
