"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Can } from "@/components/can";
import { CreatePermissionGroupDialog } from "@/components/create-permission-group-dialog";
import { PermissionGroupCard } from "@/components/permission-group-card";
import { ListPageHeader } from "@/components/list-page-header";
import { ListToolbar } from "@/components/list-toolbar";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { usePermissionGroups } from "@/lib/api/permissions";
import { useDebouncedValue } from "@/lib/use-debounced-value";

export default function PermissionsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = usePermissionGroups(debouncedSearch);

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Permissions"
        description="Permission groups and the actions they grant."
        action={
          <Can permission="permission:create">
            <CreatePermissionGroupDialog />
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search groups or permissions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </ListToolbar>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.data.length === 0 ? (
        <EmptyState title="No permission groups found" description="Create a group to get started." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.data.map((group) => (
            <PermissionGroupCard key={group.id} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}
