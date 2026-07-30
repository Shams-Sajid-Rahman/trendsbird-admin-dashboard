import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { PaginatedMeta } from "@/lib/types";

export interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoId: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface ListBrandsParams {
  search?: string;
  active?: boolean;
  page: number;
  pageSize?: number;
}

export function useBrands(params: ListBrandsParams) {
  return useQuery({
    queryKey: ["brands", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 20),
      });
      if (params.search) query.set("search", params.search);
      if (params.active !== undefined) query.set("active", String(params.active));
      const result = await apiGet<Brand[]>(`/brands?${query.toString()}`);
      return { brands: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useBrand(id: string | undefined) {
  return useQuery({
    queryKey: ["brand", id],
    queryFn: () => apiGet<Brand>(`/brands/${id}`),
    enabled: !!id,
  });
}

interface CreateBrandInput {
  name: string;
  slug?: string;
  description?: string;
  logoId?: string;
  isActive?: boolean;
}

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBrandInput) => apiPost<Brand>("/brands", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brands"] }),
  });
}

interface UpdateBrandInput {
  id: string;
  name?: string;
  slug?: string;
  description?: string;
  logoId?: string | null;
  isActive?: boolean;
}

export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateBrandInput) => apiPatch<Brand>(`/brands/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["brands"] });
      queryClient.invalidateQueries({ queryKey: ["brand", variables.id] });
    },
  });
}

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/brands/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["brands"] }),
  });
}
