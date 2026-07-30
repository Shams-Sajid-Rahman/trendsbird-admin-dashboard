import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageId: string | null;
  parentCategoryId: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryTreeNode extends Category {
  children: CategoryTreeNode[];
}

export function useCategoryTree() {
  return useQuery({
    queryKey: ["category-tree"],
    queryFn: () => apiGet<CategoryTreeNode[]>("/categories/tree"),
  });
}

export function useCategory(id: string | undefined) {
  return useQuery({
    queryKey: ["category", id],
    queryFn: () => apiGet<Category>(`/categories/${id}`),
    enabled: !!id,
  });
}

interface CreateCategoryInput {
  name: string;
  slug?: string;
  description?: string;
  imageId?: string;
  parentCategoryId?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateCategoryInput) => apiPost<Category>("/categories", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["category-tree"] }),
  });
}

interface UpdateCategoryInput {
  id: string;
  name?: string;
  slug?: string;
  description?: string;
  imageId?: string | null;
  parentCategoryId?: string | null;
  isActive?: boolean;
  sortOrder?: number;
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateCategoryInput) => apiPatch<Category>(`/categories/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["category-tree"] });
      queryClient.invalidateQueries({ queryKey: ["category", variables.id] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/categories/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["category-tree"] }),
  });
}
