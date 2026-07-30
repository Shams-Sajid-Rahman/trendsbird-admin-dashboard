"use client";

import { useAuth } from "./auth-context";

export function usePermission(permission: string): boolean {
  const { permissions } = useAuth();
  return permissions.includes(permission);
}

export function useAnyPermission(perms: string[]): boolean {
  const { permissions } = useAuth();
  return perms.some((permission) => permissions.includes(permission));
}
