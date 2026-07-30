"use client";

import { useState } from "react";
import { ChevronRightIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Can } from "@/components/can";
import { LinkButton } from "@/components/link-button";
import { useDeleteCategory, type CategoryTreeNode } from "@/lib/api/categories";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

function CategoryTreeItem({ node, depth }: { node: CategoryTreeNode; depth: number }) {
  const [open, setOpen] = useState(true);
  const deleteCategory = useDeleteCategory();
  const hasChildren = node.children.length > 0;

  const handleDelete = () => {
    if (
      !window.confirm(
        `Delete category "${node.name}"? Its children will be promoted to its parent.`
      )
    )
      return;
    deleteCategory.mutate(node.id, {
      onSuccess: () => toast.success(`Category "${node.name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete category"),
    });
  };

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <div
        className={cn("flex items-center gap-1.5 rounded-lg py-1.5 pr-2 transition-colors hover:bg-accent/50")}
        style={{ paddingLeft: `${depth * 1.5}rem` }}
      >
        {hasChildren ? (
          <CollapsibleTrigger
            render={
              <Button variant="ghost" size="icon-sm" className="size-6 shrink-0" />
            }
          >
            <ChevronRightIcon className={cn("size-4 transition-transform", open && "rotate-90")} />
          </CollapsibleTrigger>
        ) : (
          <span className="inline-block size-6 shrink-0" />
        )}

        <span className="font-medium">{node.name}</span>
        <span className="text-xs text-muted-foreground">{node.slug}</span>
        {!node.isActive ? (
          <Badge variant="outline" className="ml-1">
            Inactive
          </Badge>
        ) : null}

        <div className="ml-auto flex items-center gap-1">
          <Can permission="category:create">
            <LinkButton href={`/categories/new?parentId=${node.id}`} variant="ghost" size="icon-sm">
              <PlusIcon />
            </LinkButton>
          </Can>
          <Can permission="category:update">
            <LinkButton href={`/categories/${node.id}`} variant="ghost" size="icon-sm">
              <PencilIcon />
            </LinkButton>
          </Can>
          <Can permission="category:delete">
            <Button variant="ghost" size="icon-sm" onClick={handleDelete} disabled={deleteCategory.isPending}>
              <Trash2Icon />
            </Button>
          </Can>
        </div>
      </div>

      {hasChildren ? (
        <CollapsibleContent>
          {node.children.map((child) => (
            <CategoryTreeItem key={child.id} node={child} depth={depth + 1} />
          ))}
        </CollapsibleContent>
      ) : null}
    </Collapsible>
  );
}

export function CategoryTree({ nodes }: { nodes: CategoryTreeNode[] }) {
  return (
    <div className="rounded-xl border border-border bg-card p-2 shadow-sm">
      {nodes.map((node) => (
        <CategoryTreeItem key={node.id} node={node} depth={0} />
      ))}
    </div>
  );
}
