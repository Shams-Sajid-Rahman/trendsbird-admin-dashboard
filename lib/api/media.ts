import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, uploadWithProgress } from "@/lib/api-client";
import type { PaginatedMeta } from "@/lib/types";

export interface Media {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  title: string | null;
  altText: string | null;
  originalFilename: string | null;
  mimeType: string | null;
  fileSize: number | null;
  width: number | null;
  height: number | null;
  createdAt: string;
  updatedAt: string;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export function mediaUrl(path: string | null): string | undefined {
  if (!path) return undefined;
  return `${API_URL}${path}`;
}

interface ListMediaParams {
  search?: string;
  type?: string;
  page: number;
  pageSize?: number;
}

export function useMediaList(params: ListMediaParams) {
  return useQuery({
    queryKey: ["media", params],
    queryFn: async () => {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: String(params.pageSize ?? 24),
      });
      if (params.search) query.set("search", params.search);
      if (params.type) query.set("type", params.type);
      const result = await apiGet<Media[]>(`/media?${query.toString()}`);
      return { media: result.data, meta: result.meta as unknown as PaginatedMeta };
    },
  });
}

export function useMediaItem(id: string | undefined) {
  return useQuery({
    queryKey: ["media-item", id],
    queryFn: () => apiGet<Media>(`/media/${id}`),
    enabled: !!id,
  });
}

export function useUploadMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ files, onProgress }: { files: File[]; onProgress?: (percent: number) => void }) => {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      return uploadWithProgress<Media[]>("/media/upload", formData, onProgress);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["media"] }),
  });
}

export function useUpdateMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: { id: string; title?: string; altText?: string }) =>
      apiPatch<Media>(`/media/${id}`, body),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["media"] });
      queryClient.invalidateQueries({ queryKey: ["media-item", variables.id] });
    },
  });
}

export function useDeleteMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiDelete(`/media/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["media"] }),
  });
}
