"use client";

import { useState } from "react";
import { SearchIcon } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/command-palette";
import { NotificationBell } from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

export function TopNavbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <header className="glass-panel sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />
      <Button
        variant="outline"
        size="sm"
        className="ml-1 w-full max-w-xs justify-start gap-2 text-muted-foreground sm:w-64"
        onClick={() => setPaletteOpen(true)}
      >
        <SearchIcon className="size-4" />
        <span className="flex-1 text-left">Search...</span>
        <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium sm:inline">
          Ctrl K
        </kbd>
      </Button>
      <div className="flex-1" />
      <NotificationBell />
      <ThemeToggle />
      <Separator orientation="vertical" className="h-6" />
      <UserMenu />
      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
    </header>
  );
}
