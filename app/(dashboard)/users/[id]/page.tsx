"use client";

import { use } from "react";
import { UserForm } from "@/components/user-form";

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">Edit User</h1>
      <UserForm userId={id} />
    </div>
  );
}
