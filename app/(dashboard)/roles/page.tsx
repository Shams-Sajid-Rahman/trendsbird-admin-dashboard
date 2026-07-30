"use client";

import { useState } from "react";
import Link from "next/link";
import { LockIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Can } from "@/components/can";
import { LinkButton } from "@/components/link-button";
import { ListPageHeader } from "@/components/list-page-header";
import { ListToolbar } from "@/components/list-toolbar";
import { DataPager } from "@/components/data-pager";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { useDeleteRole, useRoles } from "@/lib/api/roles";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ApiError } from "@/lib/api-client";

export default function RolesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = useRoles({ search: debouncedSearch, page });
  const deleteRole = useDeleteRole();

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete role "${name}"? This cannot be undone.`)) return;
    deleteRole.mutate(id, {
      onSuccess: () => toast.success(`Role "${name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete role"),
    });
  };

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Roles"
        description="Manage roles and their permission grants."
        action={
          <Can permission="role:create">
            <LinkButton href="/roles/new">
              <PlusIcon />
              New Role
            </LinkButton>
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search roles..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
      </ListToolbar>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.roles.length === 0 ? (
        <EmptyState title="No roles found" description="Create a role to get started." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Users</TableHead>
                <TableHead className="w-1" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.roles.map((role) => (
                <TableRow key={role.id}>
                  <TableCell className="font-medium">
                    <Link href={`/roles/${role.id}`} className="hover:underline">
                      {role.name}
                    </Link>
                    {role.isGrantAll ? (
                      <Badge variant="secondary" className="ml-2">
                        Grant-all
                      </Badge>
                    ) : null}
                    {role.isSystem ? (
                      <Badge variant="outline" className="ml-2 gap-1">
                        <LockIcon className="size-3" />
                        System
                      </Badge>
                    ) : null}
                  </TableCell>
                  <TableCell className="text-muted-foreground">{role.description ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={role.isActive ? "default" : "outline"}>
                      {role.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>{role.userCount}</TableCell>
                  <TableCell className="text-right">
                    <Can permission="role:delete">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(role.id, role.name)}
                        disabled={deleteRole.isPending || role.isSystem}
                        title={role.isSystem ? "System roles cannot be deleted" : undefined}
                      >
                        <Trash2Icon />
                      </Button>
                    </Can>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <DataPager
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            total={data.meta.total}
            onPageChange={setPage}
          />
        </>
      )}
    </div>
  );
}
