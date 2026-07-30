"use client";

import { useState } from "react";
import { CheckIcon, PencilIcon, PlusIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Can } from "@/components/can";
import { useDeletePermission, useUpdatePermissionGroup, type PermissionGroup } from "@/lib/api/permissions";
import { ApiError } from "@/lib/api-client";

function titleCase(slug: string): string {
  return slug
    .split(/[_-]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function actionLabel(permissionName: string): string {
  const action = permissionName.split(":")[1] ?? permissionName;
  return titleCase(action);
}

export function PermissionGroupCard({ group }: { group: PermissionGroup }) {
  const [editingDescription, setEditingDescription] = useState(false);
  const [description, setDescription] = useState(group.description ?? "");
  const [addingAction, setAddingAction] = useState(false);
  const [newAction, setNewAction] = useState("");

  const updateGroup = useUpdatePermissionGroup();
  const deletePermission = useDeletePermission();

  const saveDescription = () => {
    updateGroup.mutate(
      { id: group.id, description },
      {
        onSuccess: () => setEditingDescription(false),
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update description"),
      }
    );
  };

  const handleAddAction = () => {
    const slug = newAction.trim();
    if (!slug) return;
    updateGroup.mutate(
      { id: group.id, addActions: [slug] },
      {
        onSuccess: () => {
          setNewAction("");
          setAddingAction(false);
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to add action"),
      }
    );
  };

  const handleDeletePermission = (permissionId: string, permissionName: string) => {
    if (!window.confirm(`Delete permission "${permissionName}"? This can't be undone.`)) return;
    deletePermission.mutate(permissionId, {
      onSuccess: () => toast.success(`Permission "${permissionName}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete permission"),
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{titleCase(group.name)}</span>
        </CardTitle>
        {editingDescription ? (
          <div className="flex items-center gap-2">
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-8"
              autoFocus
            />
            <Button size="icon-sm" variant="ghost" onClick={saveDescription} disabled={updateGroup.isPending}>
              <CheckIcon />
            </Button>
            <Button
              size="icon-sm"
              variant="ghost"
              onClick={() => {
                setDescription(group.description ?? "");
                setEditingDescription(false);
              }}
            >
              <XIcon />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <span>{group.description ?? "No description"}</span>
            <Can permission="permission:update">
              <Button size="icon-sm" variant="ghost" onClick={() => setEditingDescription(true)}>
                <PencilIcon className="size-3.5" />
              </Button>
            </Can>
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-1.5">
          {group.permissions.map((permission) => (
            <Badge key={permission.id} variant="secondary" className="gap-1">
              {actionLabel(permission.name)}
              <Can permission="permission:delete">
                <button
                  type="button"
                  onClick={() => handleDeletePermission(permission.id, permission.name)}
                  className="rounded-full hover:bg-muted-foreground/20"
                  disabled={deletePermission.isPending}
                >
                  <XIcon className="size-3" />
                </button>
              </Can>
            </Badge>
          ))}
          <Can permission="permission:update">
            {addingAction ? (
              <div className="flex items-center gap-1">
                <Input
                  value={newAction}
                  onChange={(e) => setNewAction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddAction();
                    }
                    if (e.key === "Escape") {
                      setAddingAction(false);
                      setNewAction("");
                    }
                  }}
                  placeholder="action name"
                  className="h-7 w-32"
                  autoFocus
                />
                <Button size="icon-sm" variant="ghost" onClick={handleAddAction} disabled={updateGroup.isPending}>
                  <CheckIcon className="size-3.5" />
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" className="h-7" onClick={() => setAddingAction(true)}>
                <PlusIcon className="size-3.5" />
                Add action
              </Button>
            )}
          </Can>
        </div>
      </CardContent>
    </Card>
  );
}
