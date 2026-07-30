"use client";

import { use } from "react";
import { AttributeForm } from "@/components/attribute-form";

export default function EditAttributePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit Attribute</h1>
      <AttributeForm attributeId={id} />
    </div>
  );
}
