"use client";

import { use } from "react";
import { BrandForm } from "@/components/brand-form";

export default function EditBrandPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit Brand</h1>
      <BrandForm brandId={id} />
    </div>
  );
}
