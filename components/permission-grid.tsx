"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { PermissionGroup } from "@/lib/api/permissions";

function titleCase(slug: string): string {
  return slug
    .split(/[_-]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function actionLabel(permissionName: string): string {
  const action = permissionName.split(":")[1] ?? permissionName;
  return titleCase(action);
}

interface PermissionGridProps {
  groups: PermissionGroup[];
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  disabled?: boolean;
}

export function PermissionGrid({ groups, selected, onChange, disabled }: PermissionGridProps) {
  const toggleOne = (id: string, checked: boolean) => {
    const next = new Set(selected);
    if (checked) {
      next.add(id);
    } else {
      next.delete(id);
    }
    onChange(next);
  };

  const toggleGroup = (group: PermissionGroup, checked: boolean) => {
    const next = new Set(selected);
    for (const permission of group.permissions) {
      if (checked) {
        next.add(permission.id);
      } else {
        next.delete(permission.id);
      }
    }
    onChange(next);
  };

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const selectedInGroup = group.permissions.filter((p) => selected.has(p.id)).length;
        const allSelected = selectedInGroup === group.permissions.length && group.permissions.length > 0;
        const someSelected = selectedInGroup > 0 && !allSelected;

        return (
          <div key={group.id} className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between border-b pb-2">
              <h3 className="font-medium">{titleCase(group.name)}</h3>
              <div className="flex items-center gap-2">
                <Checkbox
                  id={`select-all-${group.id}`}
                  checked={allSelected}
                  indeterminate={someSelected}
                  disabled={disabled}
                  onCheckedChange={(checked) => toggleGroup(group, checked === true)}
                />
                <Label htmlFor={`select-all-${group.id}`} className="text-sm text-muted-foreground">
                  Select all
                </Label>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {group.permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`perm-${permission.id}`}
                    checked={selected.has(permission.id)}
                    disabled={disabled}
                    onCheckedChange={(checked) => toggleOne(permission.id, checked === true)}
                  />
                  <Label htmlFor={`perm-${permission.id}`} className="text-sm font-normal">
                    {actionLabel(permission.name)}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
