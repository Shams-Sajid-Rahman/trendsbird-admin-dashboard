import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { PaginatedMeta } from "@/lib/types";

export interface UserListItem {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  gender: string | null;
  avatar: string | null;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  roleId: string;
  role: { id: string; name: string };
}

interface ListUsersParams {
  search?: string;
  roleId?: string;
  active?: boolean;
  page: number;
  pageSize?: number;
}

export function useUsers(params: ListUsersParams) {
  return useQuery({
    queryKey: ["users", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 20),
      });
      if (params.search) query.set("search", params.search);
      if (params.roleId) query.set("roleId", params.roleId);
      if (params.active !== undefined) query.set("active", String(params.active));
      const result = await apiGet<UserListItem[]>(`/users?${query.toString()}`);
      return { users: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useUserDetail(id: string | undefined) {
  return useQuery({
    queryKey: ["user", id],
    queryFn: () => apiGet<UserListItem>(`/users/${id}`),
    enabled: !!id,
  });
}

interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  gender?: string;
  roleId: string;
  isActive?: boolean;
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateUserInput) => apiPost<UserListItem>("/users", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}

interface UpdateUserInput {
  id: string;
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  gender?: string;
  roleId?: string;
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateUserInput) => apiPatch<UserListItem>(`/users/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiPatch<UserListItem>(`/users/${id}/status`, { isActive }),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      queryClient.invalidateQueries({ queryKey: ["user", variables.id] });
    },
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["users"] }),
  });
}
