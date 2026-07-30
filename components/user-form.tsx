"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/data-state";
import { RoleSelect } from "@/components/role-select";
import { useCreateUser, useUpdateUser, useUpdateUserStatus, useUserDetail, type UserListItem } from "@/lib/api/users";
import { ApiError, fieldError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";

export function UserForm({ userId }: { userId?: string }) {
  const isEdit = !!userId;
  const { data: userResult, isLoading, isError, error } = useUserDetail(userId);

  if (isEdit && isLoading) return <LoadingState />;
  if (isEdit && isError) return <ErrorState error={error} />;

  return <UserFormFields key={userResult?.data?.id ?? "new"} userId={userId} initialUser={userResult?.data} />;
}

function UserFormFields({ userId, initialUser }: { userId?: string; initialUser?: UserListItem }) {
  const isEdit = !!userId;
  const router = useRouter();
  const { user: currentUser } = useAuth();
  const isSelf = isEdit && userId === currentUser?.id;

  const createUser = useCreateUser();
  const updateUser = useUpdateUser();
  const updateStatus = useUpdateUserStatus();

  const [name, setName] = useState(initialUser?.name ?? "");
  const [email, setEmail] = useState(initialUser?.email ?? "");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState(initialUser?.phone ?? "");
  const [roleId, setRoleId] = useState(initialUser?.roleId ?? "");
  const [isActive, setIsActive] = useState(initialUser?.isActive ?? true);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const isSaving = createUser.isPending || updateUser.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!roleId) {
      toast.error("Please select a role");
      return;
    }

    if (!isEdit) {
      createUser.mutate(
        { name, email, password, phone: phone || undefined, roleId, isActive },
        {
          onSuccess: (result) => {
            toast.success(`User "${result.data.name}" created`);
            router.push(`/users/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create user");
          },
        }
      );
      return;
    }

    updateUser.mutate(
      {
        id: userId!,
        name,
        email,
        phone: phone || undefined,
        ...(password ? { password } : {}),
        ...(isSelf ? {} : { roleId }),
      },
      {
        onSuccess: () => toast.success("User updated"),
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to update user");
        },
      }
    );
  };

  const handleActiveToggle = (next: boolean) => {
    if (!isEdit) {
      setIsActive(next);
      return;
    }
    updateStatus.mutate(
      { id: userId!, isActive: next },
      {
        onSuccess: () => setIsActive(next),
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update status"),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              {fieldError(submitError, "name") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "name")}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              {fieldError(submitError, "email") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "email")}</p>
              ) : null}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">
              Password {isEdit ? <span className="text-muted-foreground">(leave blank to keep current)</span> : null}
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!isEdit}
              minLength={8}
            />
            {fieldError(submitError, "password") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "password")}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              {fieldError(submitError, "phone") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "phone")}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <RoleSelect value={roleId} onChange={setRoleId} disabled={isSelf} />
              {isSelf ? (
                <p className="text-xs text-muted-foreground">You cannot change your own role.</p>
              ) : null}
              {fieldError(submitError, "roleId") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "roleId")}</p>
              ) : null}
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
            <Label htmlFor="isActive" className="flex flex-col items-start gap-0.5">
              Active
              <span className="text-xs font-normal text-muted-foreground">
                Inactive users cannot sign in.
              </span>
            </Label>
            <Switch id="isActive" checked={isActive} onCheckedChange={handleActiveToggle} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/users")}>
          Cancel
        </Button>
        <Button type="submit" variant="gradient" disabled={isSaving}>
          {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create user"}
        </Button>
      </div>
    </form>
  );
}
