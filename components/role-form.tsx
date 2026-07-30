"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/data-state";
import { PermissionGrid } from "@/components/permission-grid";
import { usePermissionGroups } from "@/lib/api/permissions";
import {
  useCreateRole,
  useRole,
  useSetGrantAll,
  useUpdateRole,
  useUpdateRolePermissions,
  type RoleDetail,
} from "@/lib/api/roles";
import { ApiError, fieldError } from "@/lib/api-client";
import { usePermission } from "@/lib/use-permission";

export function RoleForm({ roleId }: { roleId?: string }) {
  const isEdit = !!roleId;
  const { data: roleResult, isLoading: roleLoading, isError: roleError, error: roleErrorObj } = useRole(roleId);

  if (isEdit && roleLoading) return <LoadingState />;
  if (isEdit && roleError) return <ErrorState error={roleErrorObj} />;

  return <RoleFormFields key={roleResult?.data?.id ?? "new"} roleId={roleId} initialRole={roleResult?.data} />;
}

function RoleFormFields({ roleId, initialRole }: { roleId?: string; initialRole?: RoleDetail }) {
  const isEdit = !!roleId;
  const router = useRouter();
  const canUpdate = usePermission("role:update");

  const { data: groupsResult, isLoading: groupsLoading, isError: groupsError, error: groupsErrorObj } =
    usePermissionGroups();

  const createRole = useCreateRole();
  const updateRole = useUpdateRole();
  const updateRolePermissions = useUpdateRolePermissions();
  const setGrantAll = useSetGrantAll();

  const [name, setName] = useState(initialRole?.name ?? "");
  const [description, setDescription] = useState(initialRole?.description ?? "");
  const [isActive, setIsActive] = useState(initialRole?.isActive ?? true);
  const [isGrantAll, setIsGrantAll] = useState(initialRole?.isGrantAll ?? false);
  const initialIds = new Set(initialRole?.permissions.map((p) => p.id) ?? []);
  const [selected, setSelected] = useState<Set<string>>(initialIds);
  const [initialSelected, setInitialSelected] = useState<Set<string>>(initialIds);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const isSystemRole = initialRole?.isSystem ?? false;

  const isSaving = createRole.isPending || updateRole.isPending || updateRolePermissions.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isEdit) {
      createRole.mutate(
        { name, description: description || undefined, isActive, permissionIds: Array.from(selected) },
        {
          onSuccess: (result) => {
            toast.success(`Role "${result.data.name}" created`);
            router.push(`/roles/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create role");
          },
        }
      );
      return;
    }

    try {
      await updateRole.mutateAsync({ id: roleId!, name, description: description || undefined, isActive });

      const toAdd = Array.from(selected).filter((id) => !initialSelected.has(id));
      const toRemove = Array.from(initialSelected).filter((id) => !selected.has(id));
      if (toAdd.length > 0 || toRemove.length > 0) {
        await updateRolePermissions.mutateAsync({
          id: roleId!,
          addPermissionIds: toAdd.length > 0 ? toAdd : undefined,
          removePermissionIds: toRemove.length > 0 ? toRemove : undefined,
        });
        setInitialSelected(new Set(selected));
      }

      toast.success("Role updated");
    } catch (err) {
      setSubmitError(err);
      toast.error(err instanceof ApiError ? err.message : "Failed to update role");
    }
  };

  const handleGrantAllToggle = (enabled: boolean) => {
    if (!roleId) return;
    setGrantAll.mutate(
      { id: roleId, enabled },
      {
        onSuccess: () => {
          setIsGrantAll(enabled);
          toast.success(enabled ? "Grant-all enabled" : "Grant-all disabled");
        },
        onError: (err) => {
          toast.error(err instanceof ApiError ? err.message : "Failed to update grant-all");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={!canUpdate && isEdit}
            />
            {fieldError(submitError, "name") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "name")}</p>
            ) : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={!canUpdate && isEdit}
            />
            {fieldError(submitError, "description") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "description")}</p>
            ) : null}
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
            <Label htmlFor="isActive" className="flex flex-col items-start gap-0.5">
              Active
              {isSystemRole ? (
                <span className="text-xs font-normal text-muted-foreground">
                  System roles cannot be deactivated.
                </span>
              ) : null}
            </Label>
            <Switch
              id="isActive"
              checked={isActive}
              onCheckedChange={setIsActive}
              disabled={(!canUpdate && isEdit) || isSystemRole}
            />
          </div>

          {isEdit ? (
            <div className="flex items-center justify-between rounded-lg border border-warning/30 bg-warning/10 px-3 py-2.5">
              <Label htmlFor="isGrantAll" className="pr-4">
                Grant-all
                <span className="block text-xs font-normal text-muted-foreground">
                  {isSystemRole
                    ? "Locked on for system roles."
                    : "Bypasses all permission checks for this role."}
                </span>
              </Label>
              <Switch
                id="isGrantAll"
                checked={isGrantAll}
                onCheckedChange={handleGrantAllToggle}
                disabled={setGrantAll.isPending || !canUpdate || isSystemRole}
              />
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          {isGrantAll ? (
            <p className="text-sm text-muted-foreground">
              This role has grant-all enabled and bypasses individual permission checks. The grid below is
              disabled while grant-all is on.
            </p>
          ) : null}
          {groupsLoading ? (
            <LoadingState />
          ) : groupsError ? (
            <ErrorState error={groupsErrorObj} />
          ) : (
            <PermissionGrid
              groups={groupsResult?.data ?? []}
              selected={selected}
              onChange={setSelected}
              disabled={isGrantAll || (!canUpdate && isEdit)}
            />
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/roles")}>
          Cancel
        </Button>
        <Button type="submit" variant="gradient" disabled={isSaving || (!canUpdate && isEdit)}>
          {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create role"}
        </Button>
      </div>
    </form>
  );
}
