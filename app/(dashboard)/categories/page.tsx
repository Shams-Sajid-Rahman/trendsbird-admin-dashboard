"use client";

import { Can } from "@/components/can";
import { LinkButton } from "@/components/link-button";
import { ListPageHeader } from "@/components/list-page-header";
import { CategoryTree } from "@/components/category-tree";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { useCategoryTree } from "@/lib/api/categories";
import { PlusIcon } from "lucide-react";

export default function CategoriesPage() {
  const { data, isLoading, isError, error } = useCategoryTree();

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Categories"
        description="Organize the product catalog into a category tree."
        action={
          <Can permission="category:create">
            <LinkButton href="/categories/new">
              <PlusIcon />
              New Category
            </LinkButton>
          </Can>
        }
      />

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="No categories found" description="Create a category to get started." />
      ) : (
        <CategoryTree nodes={data.data} />
      )}
    </div>
  );
}
