"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Can } from "@/components/can";
import { mediaUrl, useDeleteMedia, useUpdateMedia, type Media } from "@/lib/api/media";
import { ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";

function EditMediaDialog({ media, onClose }: { media: Media; onClose: () => void }) {
  const [title, setTitle] = useState(media.title ?? "");
  const [altText, setAltText] = useState(media.altText ?? "");
  const updateMedia = useUpdateMedia();

  const handleSave = () => {
    updateMedia.mutate(
      { id: media.id, title, altText },
      {
        onSuccess: () => {
          toast.success("Media updated");
          onClose();
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update media"),
      }
    );
  };

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Edit media</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="relative h-40 w-full">
            <Image
              src={mediaUrl(media.thumbnailUrl ?? media.url) ?? ""}
              alt=""
              fill
              className="rounded-md object-contain"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="media-title">Title</Label>
            <Input id="media-title" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="media-alt">Alt text</Label>
            <Input id="media-alt" value={altText} onChange={(e) => setAltText(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={updateMedia.isPending}>
            {updateMedia.isPending ? "Saving..." : "Save"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface MediaGridProps {
  media: Media[];
  mode?: "manage" | "picker";
  selectedIds?: Set<string>;
  onSelect?: (media: Media) => void;
}

export function MediaGrid({ media, mode = "manage", selectedIds, onSelect }: MediaGridProps) {
  const [editing, setEditing] = useState<Media | null>(null);
  const deleteMedia = useDeleteMedia();

  const handleDelete = (item: Media) => {
    if (!window.confirm(`Delete "${item.title ?? item.originalFilename ?? "this file"}"? This can't be undone.`))
      return;
    deleteMedia.mutate(item.id, {
      onSuccess: () => toast.success("Media deleted"),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete media"),
    });
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {media.map((item) => {
          const isSelected = selectedIds?.has(item.id) ?? false;
          const isPicker = mode === "picker";
          return (
            <div
              key={item.id}
              className={cn(
                "group relative overflow-hidden rounded-lg border bg-muted/30",
                isPicker && "cursor-pointer",
                isSelected && "ring-2 ring-primary"
              )}
              onClick={isPicker ? () => onSelect?.(item) : undefined}
            >
              <div className="relative flex aspect-square items-center justify-center overflow-hidden">
                <Image
                  src={mediaUrl(item.thumbnailUrl ?? item.url) ?? ""}
                  alt={item.altText ?? ""}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="truncate p-1.5 text-xs text-muted-foreground">
                {item.title ?? item.originalFilename ?? "Untitled"}
              </div>

              {isSelected ? (
                <div className="absolute top-1.5 right-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                  <CheckIcon className="size-3" />
                </div>
              ) : null}

              {mode === "manage" ? (
                <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                  <Can permission="media:write">
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      className="size-7"
                      onClick={() => setEditing(item)}
                    >
                      <PencilIcon className="size-3.5" />
                    </Button>
                  </Can>
                  <Can permission="media:delete">
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      className="size-7"
                      onClick={() => handleDelete(item)}
                      disabled={deleteMedia.isPending}
                    >
                      <Trash2Icon className="size-3.5" />
                    </Button>
                  </Can>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {editing ? <EditMediaDialog media={editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}
