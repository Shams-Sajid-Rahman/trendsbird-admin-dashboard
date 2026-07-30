"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRoles } from "@/lib/api/roles";

interface RoleSelectProps {
  value: string | undefined;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export function RoleSelect({ value, onChange, disabled, placeholder = "Select a role" }: RoleSelectProps) {
  const { data, isLoading } = useRoles({ page: 1, pageSize: 100 });
  const items = data?.roles.map((role) => ({ value: role.id, label: role.name })) ?? [];

  return (
    <Select
      items={items}
      value={value}
      onValueChange={(next) => onChange(next as string)}
      disabled={disabled || isLoading}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {data?.roles.map((role) => (
          <SelectItem key={role.id} value={role.id}>
            {role.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
