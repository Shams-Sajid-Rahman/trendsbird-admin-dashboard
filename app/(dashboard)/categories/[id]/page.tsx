"use client";

import { use } from "react";
import { CategoryForm } from "@/components/category-form";

export default function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit Category</h1>
      <CategoryForm categoryId={id} />
    </div>
  );
}
