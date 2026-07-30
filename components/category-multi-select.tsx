"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCategoryTree, type CategoryTreeNode } from "@/lib/api/categories";

interface FlatOption {
  id: string;
  label: string;
}

function flatten(nodes: CategoryTreeNode[], depth = 0): FlatOption[] {
  const options: FlatOption[] = [];
  for (const node of nodes) {
    options.push({ id: node.id, label: `${"— ".repeat(depth)}${node.name}` });
    options.push(...flatten(node.children, depth + 1));
  }
  return options;
}

interface CategoryMultiSelectProps {
  selected: Set<string>;
  onChange: (next: Set<string>) => void;
  disabled?: boolean;
}

export function CategoryMultiSelect({ selected, onChange, disabled }: CategoryMultiSelectProps) {
  const { data } = useCategoryTree();
  const options = flatten(data?.data ?? []);
  const optionsById = new Map(options.map((o) => [o.id, o]));

  const toggle = (id: string, checked: boolean) => {
    const next = new Set(selected);
    if (checked) next.add(id);
    else next.delete(id);
    onChange(next);
  };

  const selectedLabels = Array.from(selected)
    .map((id) => optionsById.get(id)?.label.replace(/^(— )+/, ""))
    .filter(Boolean);

  return (
    <Popover>
      <PopoverTrigger render={<Button type="button" variant="outline" className="w-full justify-start font-normal" />} disabled={disabled}>
        {selectedLabels.length > 0 ? selectedLabels.join(", ") : "Select categories"}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="start">
        <ScrollArea className="max-h-72 p-2.5">
          <div className="space-y-1">
            {options.map((option) => (
              <div key={option.id} className="flex items-center gap-2 rounded px-1 py-0.5 hover:bg-muted/50">
                <Checkbox
                  id={`cat-${option.id}`}
                  checked={selected.has(option.id)}
                  onCheckedChange={(checked) => toggle(option.id, checked === true)}
                />
                <Label htmlFor={`cat-${option.id}`} className="flex-1 text-sm font-normal whitespace-pre">
                  {option.label}
                </Label>
              </div>
            ))}
            {options.length === 0 ? (
              <p className="p-2 text-sm text-muted-foreground">No categories yet.</p>
            ) : null}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
