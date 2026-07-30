import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { Media } from "@/lib/api/media";
import type { PaginatedMeta } from "@/lib/types";

export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface ProductMediaAttachment {
  id: string;
  mediaId: string;
  media: Media;
  isThumbnail: boolean;
  isGallery: boolean;
  sortOrder: number;
}

export interface ProductCategoryRef {
  id: string;
  name: string;
  slug?: string;
}

export interface ProductVariantAttributeValueRef {
  id: string;
  value: string;
  slug: string;
  referenceValue: string | null;
  attribute: { id: string; name: string; slug: string; type: string };
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  price: string | null;
  salePrice: string | null;
  stock: number | null;
  stockStatus: StockStatus | null;
  lowStockThreshold: number | null;
  weight: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  media: ProductMediaAttachment[];
  attributeValues: ProductVariantAttributeValueRef[];
}

export interface ProductListItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  hasVariants: boolean;
  price: string | null;
  salePrice: string | null;
  stock: number | null;
  stockStatus: StockStatus | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  brandId: string | null;
  brand: { id: string; name: string } | null;
  categories: ProductCategoryRef[];
  thumbnail: { id: string; url: string; thumbnailUrl: string | null } | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductDetail {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  shortDescription: string | null;
  hasVariants: boolean;
  price: string | null;
  salePrice: string | null;
  stock: number | null;
  stockStatus: StockStatus | null;
  weight: string | null;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
  brandId: string | null;
  brand: { id: string; name: string } | null;
  categories: ProductCategoryRef[];
  media: ProductMediaAttachment[];
  variants: ProductVariant[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaAttachmentInput {
  mediaId: string;
  isThumbnail?: boolean;
  isGallery?: boolean;
  sortOrder?: number;
}

interface ListProductsParams {
  search?: string;
  categoryId?: string;
  brandId?: string;
  active?: boolean;
  sortBy?: "name" | "price" | "createdAt" | "sortOrder" | "sku";
  sortDir?: "asc" | "desc";
  page: number;
  pageSize?: number;
}

export function useProducts(params: ListProductsParams) {
  return useQuery({
    queryKey: ["products", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 20),
        sortBy: params.sortBy ?? "sortOrder",
        sortDir: params.sortDir ?? "asc",
      });
      if (params.search) query.set("search", params.search);
      if (params.categoryId) query.set("categoryId", params.categoryId);
      if (params.brandId) query.set("brandId", params.brandId);
      if (params.active !== undefined) query.set("active", String(params.active));
      const result = await apiGet<ProductListItem[]>(`/products?${query.toString()}`);
      return { products: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useProduct(id: string | undefined) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => apiGet<ProductDetail>(`/products/${id}`),
    enabled: !!id,
  });
}

interface CreateProductInput {
  name: string;
  slug?: string;
  sku: string;
  description?: string;
  shortDescription?: string;
  hasVariants?: boolean;
  price?: number;
  salePrice?: number;
  stock?: number;
  weight?: number;
  isActive?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  brandId?: string;
  categoryIds?: string[];
  media?: MediaAttachmentInput[];
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProductInput) => apiPost<ProductDetail>("/products", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

interface UpdateProductInput {
  id: string;
  name?: string;
  slug?: string;
  sku?: string;
  description?: string;
  shortDescription?: string;
  hasVariants?: boolean;
  price?: number | null;
  salePrice?: number | null;
  stock?: number | null;
  weight?: number | null;
  isActive?: boolean;
  isFeatured?: boolean;
  sortOrder?: number;
  brandId?: string | null;
  categoryIds?: string[];
  media?: MediaAttachmentInput[];
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateProductInput) => apiPatch<ProductDetail>(`/products/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
    },
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/products/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  });
}

interface VariantFieldsInput {
  price?: number;
  salePrice?: number;
  stock?: number;
  lowStockThreshold?: number;
  weight?: number;
  isActive?: boolean;
}

interface GenerateVariantsInput {
  productId: string;
  attributeGroups: { attributeId: string; attributeValueIds: string[] }[];
  exclude?: string[][];
  skuPrefix: string;
  defaults?: VariantFieldsInput;
  overrides?: (VariantFieldsInput & { attributeValueIds: string[]; sku?: string })[];
}

export function useGenerateVariants() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, ...body }: GenerateVariantsInput) =>
      apiPost<ProductDetail>(`/products/${productId}/variants`, body),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] }),
  });
}

interface UpdateVariantInput extends VariantFieldsInput {
  productId: string;
  variantId: string;
  sku?: string;
}

export function useUpdateVariant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId, ...body }: UpdateVariantInput) =>
      apiPatch<ProductDetail>(`/products/${productId}/variants/${variantId}`, body),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] }),
  });
}

export function useDeleteVariant() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: string; variantId: string }) =>
      apiDelete<ProductDetail>(`/products/${productId}/variants/${variantId}`),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] }),
  });
}
