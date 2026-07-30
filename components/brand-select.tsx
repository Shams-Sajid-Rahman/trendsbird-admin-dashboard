"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useBrands } from "@/lib/api/brands";

const NONE_VALUE = "__none__";

interface BrandSelectProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
}

export function BrandSelect({ value, onChange, disabled }: BrandSelectProps) {
  const { data, isLoading } = useBrands({ page: 1, pageSize: 100 });
  const items = [
    { value: NONE_VALUE, label: "No brand" },
    ...(data?.brands.map((b) => ({ value: b.id, label: b.name })) ?? []),
  ];

  return (
    <Select
      items={items}
      value={value ?? NONE_VALUE}
      onValueChange={(next) => onChange(next === NONE_VALUE ? null : (next as string))}
      disabled={disabled || isLoading}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="No brand" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE_VALUE}>No brand</SelectItem>
        {data?.brands.map((brand) => (
          <SelectItem key={brand.id} value={brand.id}>
            {brand.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
