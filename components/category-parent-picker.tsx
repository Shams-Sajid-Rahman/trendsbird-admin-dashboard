"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategoryTree, type CategoryTreeNode } from "@/lib/api/categories";

const NONE_VALUE = "__none__";

interface FlatOption {
  id: string;
  label: string;
}

function flatten(nodes: CategoryTreeNode[], excludeId: string | undefined, depth = 0): FlatOption[] {
  const options: FlatOption[] = [];
  for (const node of nodes) {
    if (node.id === excludeId) continue;
    options.push({ id: node.id, label: `${"— ".repeat(depth)}${node.name}` });
    options.push(...flatten(node.children, excludeId, depth + 1));
  }
  return options;
}

interface CategoryParentPickerProps {
  value: string | null;
  onChange: (value: string | null) => void;
  excludeId?: string;
  disabled?: boolean;
}

export function CategoryParentPicker({ value, onChange, excludeId, disabled }: CategoryParentPickerProps) {
  const { data, isLoading } = useCategoryTree();
  const options = flatten(data?.data ?? [], excludeId);

  return (
    <Select
      items={[{ value: NONE_VALUE, label: "No parent (root category)" }, ...options.map((o) => ({ value: o.id, label: o.label }))]}
      value={value ?? NONE_VALUE}
      onValueChange={(next) => onChange(next === NONE_VALUE ? null : (next as string))}
      disabled={disabled || isLoading}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="No parent (root category)" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE_VALUE}>No parent (root category)</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
