"use client";

import { use } from "react";
import { RoleForm } from "@/components/role-form";

export default function EditRolePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit Role</h1>
      <RoleForm roleId={id} />
    </div>
  );
}
