"use client";

import Image from "next/image";
import { ArrowLeftIcon, ArrowRightIcon, StarIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MediaPickerDialog } from "@/components/media-picker-dialog";
import { mediaUrl, type Media } from "@/lib/api/media";
import { cn } from "@/lib/utils";

export interface ProductMediaDraft {
  mediaId: string;
  media: Media;
  isThumbnail: boolean;
  isGallery: boolean;
  sortOrder: number;
}

interface ProductMediaManagerProps {
  items: ProductMediaDraft[];
  onChange: (next: ProductMediaDraft[]) => void;
}

function resequence(items: ProductMediaDraft[]): ProductMediaDraft[] {
  return items.map((item, index) => ({ ...item, sortOrder: index }));
}

export function ProductMediaManager({ items, onChange }: ProductMediaManagerProps) {
  const handleAdd = (media: Media) => {
    if (items.some((item) => item.mediaId === media.id)) return;
    const next = resequence([
      ...items,
      { mediaId: media.id, media, isThumbnail: items.length === 0, isGallery: true, sortOrder: items.length },
    ]);
    onChange(next);
  };

  const handleRemove = (mediaId: string) => {
    const wasThumbnail = items.find((i) => i.mediaId === mediaId)?.isThumbnail;
    let next = items.filter((item) => item.mediaId !== mediaId);
    if (wasThumbnail && next.length > 0) {
      next = next.map((item, index) => ({ ...item, isThumbnail: index === 0 }));
    }
    onChange(resequence(next));
  };

  const handleSetThumbnail = (mediaId: string) => {
    onChange(items.map((item) => ({ ...item, isThumbnail: item.mediaId === mediaId })));
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const next = [...items];
    [next[index], next[targetIndex]] = [next[targetIndex], next[index]];
    onChange(resequence(next));
  };

  return (
    <div className="space-y-3">
      <MediaPickerDialog onSelect={handleAdd}>Add media</MediaPickerDialog>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">No media attached yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {items.map((item, index) => (
            <div
              key={item.mediaId}
              className={cn(
                "relative overflow-hidden rounded-lg border",
                item.isThumbnail && "ring-2 ring-primary"
              )}
            >
              <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-muted/30">
                <Image
                  src={mediaUrl(item.media.thumbnailUrl ?? item.media.url) ?? ""}
                  alt=""
                  fill
                  className="object-cover"
                />
              </div>

              {item.isThumbnail ? (
                <div className="absolute top-1.5 left-1.5 rounded-full bg-primary p-1 text-primary-foreground">
                  <StarIcon className="size-3" />
                </div>
              ) : null}

              <button
                type="button"
                onClick={() => handleRemove(item.mediaId)}
                className="absolute top-1.5 right-1.5 rounded-full bg-secondary p-1 text-secondary-foreground hover:bg-destructive hover:text-destructive-foreground"
              >
                <XIcon className="size-3" />
              </button>

              <div className="flex items-center justify-between gap-1 p-1.5">
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="size-6"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                >
                  <ArrowLeftIcon className="size-3" />
                </Button>
                {!item.isThumbnail ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-6 flex-1 px-1 text-xs"
                    onClick={() => handleSetThumbnail(item.mediaId)}
                  >
                    Set thumbnail
                  </Button>
                ) : (
                  <span className="flex-1 text-center text-xs text-muted-foreground">Thumbnail</span>
                )}
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="size-6"
                  disabled={index === items.length - 1}
                  onClick={() => handleMove(index, 1)}
                >
                  <ArrowRightIcon className="size-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
