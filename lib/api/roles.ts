import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { PaginatedMeta } from "@/lib/types";

export interface RoleListItem {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  isGrantAll: boolean;
  isSystem: boolean;
  userCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoleDetail extends RoleListItem {
  permissions: { id: string; name: string }[];
}

interface ListRolesParams {
  search?: string;
  page: number;
  pageSize?: number;
}

export function useRoles(params: ListRolesParams) {
  return useQuery({
    queryKey: ["roles", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 20),
      });
      if (params.search) query.set("search", params.search);
      const result = await apiGet<RoleListItem[]>(`/roles?${query.toString()}`);
      return { roles: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useRole(id: string | undefined) {
  return useQuery({
    queryKey: ["role", id],
    queryFn: () => apiGet<RoleDetail>(`/roles/${id}`),
    enabled: !!id,
  });
}

interface CreateRoleInput {
  name: string;
  description?: string;
  isActive?: boolean;
  permissionIds: string[];
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateRoleInput) => apiPost<RoleDetail>("/roles", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["roles"] }),
  });
}

interface UpdateRoleInput {
  id: string;
  name?: string;
  description?: string;
  isActive?: boolean;
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateRoleInput) => apiPatch<RoleDetail>(`/roles/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", variables.id] });
    },
  });
}

interface UpdateRolePermissionsInput {
  id: string;
  addPermissionIds?: string[];
  removePermissionIds?: string[];
}

export function useUpdateRolePermissions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateRolePermissionsInput) =>
      apiPatch<RoleDetail>(`/roles/${id}/permissions`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", variables.id] });
    },
  });
}

export function useSetGrantAll() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      apiPost<RoleDetail>(`/roles/${id}/grant-all`, { enabled }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role", variables.id] });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/roles/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["roles"] }),
  });
}
