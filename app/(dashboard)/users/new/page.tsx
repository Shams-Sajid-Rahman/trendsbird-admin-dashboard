import { UserForm } from "@/components/user-form";

export default function NewUserPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">New User</h1>
      <UserForm />
    </div>
  );
}
