"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Can } from "@/components/can";
import { MediaUploadButton } from "@/components/media-upload-button";
import { MediaGrid } from "@/components/media-grid";
import { ListPageHeader } from "@/components/list-page-header";
import { ListToolbar } from "@/components/list-toolbar";
import { DataPager } from "@/components/data-pager";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { useMediaList } from "@/lib/api/media";
import { useDebouncedValue } from "@/lib/use-debounced-value";

export default function MediaLibraryPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = useMediaList({ search: debouncedSearch, page });

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Media Library"
        description="Upload and manage images used across the catalog."
        action={
          <Can permission="media:upload">
            <MediaUploadButton />
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search by title or alt text..."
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
      ) : !data || data.media.length === 0 ? (
        <EmptyState title="No media found" description="Upload an image to get started." />
      ) : (
        <>
          <MediaGrid media={data.media} />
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
