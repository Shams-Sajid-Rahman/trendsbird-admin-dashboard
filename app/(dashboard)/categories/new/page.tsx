"use client";

import { useSearchParams } from "next/navigation";
import { CategoryForm } from "@/components/category-form";

export default function NewCategoryPage() {
  const searchParams = useSearchParams();
  const parentId = searchParams.get("parentId");

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">New Category</h1>
      <CategoryForm initialParentId={parentId} />
    </div>
  );
}
