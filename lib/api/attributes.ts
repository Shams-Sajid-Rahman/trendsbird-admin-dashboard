import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { PaginatedMeta } from "@/lib/types";

export type AttributeType = "DROPDOWN" | "RADIO" | "CHECKBOX" | "COLOUR_SWATCH" | "IMAGE_SWATCH";

export interface AttributeValue {
  id: string;
  attributeId: string;
  value: string;
  slug: string;
  referenceValue: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AttributeListItem {
  id: string;
  name: string;
  slug: string;
  type: AttributeType;
  isVariant: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AttributeDetail extends AttributeListItem {
  values: AttributeValue[];
}

interface ListAttributesParams {
  search?: string;
  type?: AttributeType;
  page: number;
  pageSize?: number;
}

export function useAttributes(params: ListAttributesParams) {
  return useQuery({
    queryKey: ["attributes", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 20),
      });
      if (params.search) query.set("search", params.search);
      if (params.type) query.set("type", params.type);
      const result = await apiGet<AttributeListItem[]>(`/attributes?${query.toString()}`);
      return { attributes: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useAttribute(id: string | undefined) {
  return useQuery({
    queryKey: ["attribute", id],
    queryFn: () => apiGet<AttributeDetail>(`/attributes/${id}`),
    enabled: !!id,
  });
}

export function useAttributeDetails(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: ["attribute", id],
      queryFn: () => apiGet<AttributeDetail>(`/attributes/${id}`),
    })),
  });
}

interface CreateAttributeInput {
  name: string;
  slug?: string;
  type?: AttributeType;
  isVariant?: boolean;
  sortOrder?: number;
}

export function useCreateAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAttributeInput) => apiPost<AttributeDetail>("/attributes", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attributes"] }),
  });
}

interface UpdateAttributeInput {
  id: string;
  name?: string;
  slug?: string;
  type?: AttributeType;
  isVariant?: boolean;
  sortOrder?: number;
}

export function useUpdateAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateAttributeInput) => apiPatch<AttributeDetail>(`/attributes/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["attributes"] });
      queryClient.invalidateQueries({ queryKey: ["attribute", variables.id] });
    },
  });
}

export function useDeleteAttribute() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/attributes/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["attributes"] }),
  });
}

interface AddValueInput {
  attributeId: string;
  value: string;
  slug?: string;
  referenceValue?: string;
  sortOrder?: number;
}

export function useAddAttributeValue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ attributeId, ...body }: AddValueInput) =>
      apiPost<AttributeValue>(`/attributes/${attributeId}/values`, body),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["attribute", variables.attributeId] }),
  });
}

interface UpdateValueInput {
  attributeId: string;
  valueId: string;
  value?: string;
  slug?: string;
  referenceValue?: string | null;
  sortOrder?: number;
}

export function useUpdateAttributeValue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ attributeId, valueId, ...body }: UpdateValueInput) =>
      apiPatch<AttributeValue>(`/attributes/${attributeId}/values/${valueId}`, body),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["attribute", variables.attributeId] }),
  });
}

export function useDeleteAttributeValue() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ attributeId, valueId }: { attributeId: string; valueId: string }) =>
      apiDelete(`/attributes/${attributeId}/values/${valueId}`),
    onSuccess: (_data, variables) =>
      queryClient.invalidateQueries({ queryKey: ["attribute", variables.attributeId] }),
  });
}
