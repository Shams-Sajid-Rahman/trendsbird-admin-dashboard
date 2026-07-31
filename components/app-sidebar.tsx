"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentType } from "react";
import {
  FolderTreeIcon,
  ImageIcon,
  KeyIcon,
  LayoutDashboardIcon,
  ListTreeIcon,
  PackageIcon,
  ShieldIcon,
  TagIcon,
  UsersIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { usePermission } from "@/lib/use-permission";

export interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  permission?: string;
}

// Spec 4.3: "watch means may see this menu entry and open this screen...
// Drive your sidebar from watch" - deliberately not :read, since a role can
// hold one without the other.
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboardIcon, permission: "dashboard:watch" },
  { href: "/roles", label: "Roles", icon: ShieldIcon, permission: "role:watch" },
  { href: "/users", label: "Users", icon: UsersIcon, permission: "user:watch" },
  { href: "/permissions", label: "Permissions", icon: KeyIcon, permission: "permission:watch" },
  { href: "/categories", label: "Categories", icon: FolderTreeIcon, permission: "category:watch" },
  { href: "/brands", label: "Brands", icon: TagIcon, permission: "brand:watch" },
  { href: "/media", label: "Media Library", icon: ImageIcon, permission: "media:watch" },
  { href: "/attributes", label: "Attributes", icon: ListTreeIcon, permission: "attribute:watch" },
  { href: "/products", label: "Products", icon: PackageIcon, permission: "product:watch" },
];

function NavLink({ item }: { item: NavItem }) {
  const pathname = usePathname();
  const allowed = usePermission(item.permission ?? "");

  if (item.permission && !allowed) {
    return null;
  }

  const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
  const Icon = item.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton isActive={isActive} tooltip={item.label} render={<Link href={item.href} />}>
        <Icon />
        <span>{item.label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-1.5">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gradient-brand text-primary-foreground shadow-sm shadow-primary/30">
            <PackageIcon className="size-4" />
          </div>
          <span className="font-heading font-semibold tracking-tight group-data-[collapsible=icon]:hidden">
            TrendsBird
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
