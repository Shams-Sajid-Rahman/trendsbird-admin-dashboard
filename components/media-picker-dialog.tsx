"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DataPager } from "@/components/data-pager";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { MediaGrid } from "@/components/media-grid";
import { MediaUploadButton } from "@/components/media-upload-button";
import { useMediaList, type Media } from "@/lib/api/media";
import { useDebouncedValue } from "@/lib/use-debounced-value";

interface MediaPickerDialogProps {
  children: React.ReactNode;
  onSelect: (media: Media) => void;
}

export function MediaPickerDialog({ children, onSelect }: MediaPickerDialogProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = useMediaList({ search: debouncedSearch, page, pageSize: 12 });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button type="button" variant="outline" />}>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Choose from media library</DialogTitle>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2">
          <Input
            placeholder="Search media..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="max-w-xs"
          />
          <MediaUploadButton />
        </div>

        {isLoading ? (
          <LoadingState />
        ) : isError ? (
          <ErrorState error={error} />
        ) : !data || data.media.length === 0 ? (
          <EmptyState title="No media found" description="Upload an image to get started." />
        ) : (
          <>
            <MediaGrid
              media={data.media}
              mode="picker"
              onSelect={(media) => {
                onSelect(media);
                setOpen(false);
              }}
            />
            <DataPager
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              total={data.meta.total}
              onPageChange={setPage}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
