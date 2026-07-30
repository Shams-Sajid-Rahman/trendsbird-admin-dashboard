import { RoleForm } from "@/components/role-form";

export default function NewRolePage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">New Role</h1>
      <RoleForm />
    </div>
  );
}
