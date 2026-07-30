"use client";

import { BellIcon, InboxIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

export function NotificationBell() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label="Notifications" />}>
        <BellIcon />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <PopoverHeader>
          <PopoverTitle>Notifications</PopoverTitle>
        </PopoverHeader>
        <div className="flex flex-col items-center gap-2 py-6 text-center text-muted-foreground">
          <InboxIcon className="size-8" />
          <p className="text-sm">No new notifications</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
