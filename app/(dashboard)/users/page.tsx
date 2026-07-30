"use client";

import { useState } from "react";
import Link from "next/link";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Can } from "@/components/can";
import { LinkButton } from "@/components/link-button";
import { ListPageHeader } from "@/components/list-page-header";
import { ListToolbar } from "@/components/list-toolbar";
import { DataPager } from "@/components/data-pager";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { useDeleteUser, useUpdateUserStatus, useUsers } from "@/lib/api/users";
import { useRoles } from "@/lib/api/roles";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ApiError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { usePermission } from "@/lib/use-permission";

const ALL_VALUE = "__all__";

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const canUpdate = usePermission("user:update");
  const [search, setSearch] = useState("");
  const [roleId, setRoleId] = useState<string | undefined>(undefined);
  const [active, setActive] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const { data: rolesData } = useRoles({ page: 1, pageSize: 100 });
  const { data, isLoading, isError, error } = useUsers({
    search: debouncedSearch,
    roleId,
    active: active === ALL_VALUE ? undefined : active === "active",
    page,
  });
  const updateStatus = useUpdateUserStatus();
  const deleteUser = useDeleteUser();

  const handleToggleActive = (id: string, next: boolean) => {
    updateStatus.mutate(
      { id, isActive: next },
      {
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update status"),
      }
    );
  };

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete user "${name}"? This can't be undone.`)) return;
    deleteUser.mutate(id, {
      onSuccess: () => toast.success(`User "${name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete user"),
    });
  };

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Users"
        description="Manage admin users and their roles."
        action={
          <Can permission="user:create">
            <LinkButton href="/users/new">
              <PlusIcon />
              New User
            </LinkButton>
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search by name or email..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
        <Select
          value={roleId ?? ALL_VALUE}
          onValueChange={(value) => {
            setRoleId(value === ALL_VALUE ? undefined : (value as string));
            setPage(1);
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All roles" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All roles</SelectItem>
            {rolesData?.roles.map((role) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={active}
          onValueChange={(value) => {
            setActive(value as string);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </ListToolbar>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.users.length === 0 ? (
        <EmptyState title="No users found" description="Create a user to get started." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Active</TableHead>
                <TableHead className="w-1" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">
                      <Link href={`/users/${u.id}`} className="hover:underline">
                        {u.name}
                      </Link>
                      {isSelf ? (
                        <Badge variant="secondary" className="ml-2">
                          You
                        </Badge>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>{u.role.name}</TableCell>
                    <TableCell>
                      <Switch
                        checked={u.isActive}
                        disabled={!canUpdate || updateStatus.isPending || isSelf}
                        onCheckedChange={(next) => handleToggleActive(u.id, next)}
                        title={isSelf ? "You cannot deactivate your own account" : undefined}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Can permission="user:delete">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => handleDelete(u.id, u.name)}
                          disabled={deleteUser.isPending || isSelf}
                          title={isSelf ? "You cannot delete your own account" : undefined}
                        >
                          <Trash2Icon />
                        </Button>
                      </Can>
                    </TableCell>
                  </TableRow>
                );
              })}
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
