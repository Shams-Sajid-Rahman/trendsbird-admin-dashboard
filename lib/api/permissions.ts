import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPatch, apiPost, apiDelete } from "@/lib/api-client";

export interface Permission {
  id: string;
  name: string;
  description: string | null;
}

export interface PermissionGroup {
  id: string;
  name: string;
  description: string | null;
  permissions: Permission[];
}

export function usePermissionGroups(search?: string) {
  return useQuery({
    queryKey: ["permission-groups", search ?? ""],
    queryFn: () => {
      const params = new URLSearchParams({ pageSize: "100" });
      if (search) params.set("search", search);
      return apiGet<PermissionGroup[]>(`/permissions?${params.toString()}`);
    },
  });
}

interface CreateGroupInput {
  name: string;
  description?: string;
  actions: string[];
}

export function useCreatePermissionGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateGroupInput) => apiPost<PermissionGroup>("/permissions/groups", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["permission-groups"] }),
  });
}

interface UpdateGroupInput {
  id: string;
  description?: string;
  addActions?: string[];
  removeActions?: string[];
}

export function useUpdatePermissionGroup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateGroupInput) =>
      apiPatch<PermissionGroup>(`/permissions/groups/${id}`, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["permission-groups"] }),
  });
}

export function useDeletePermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/permissions/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["permission-groups"] }),
  });
}
