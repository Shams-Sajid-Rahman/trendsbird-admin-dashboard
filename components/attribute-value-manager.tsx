"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Can } from "@/components/can";
import { MediaPickerDialog } from "@/components/media-picker-dialog";
import {
  useAddAttributeValue,
  useDeleteAttributeValue,
  type AttributeDetail,
} from "@/lib/api/attributes";
import { mediaUrl, useMediaItem, type Media } from "@/lib/api/media";
import { ApiError } from "@/lib/api-client";

const HEX_PATTERN = /^#?[0-9a-f]{6}$/i;

function ImageSwatchThumb({ mediaId }: { mediaId: string }) {
  const { data } = useMediaItem(mediaId);
  const media = data?.data;
  if (!media) return <div className="size-8 shrink-0 rounded border bg-muted" />;
  return (
    <Image
      src={mediaUrl(media.thumbnailUrl ?? media.url) ?? ""}
      alt=""
      width={32}
      height={32}
      className="size-8 shrink-0 rounded border object-cover"
    />
  );
}

export function AttributeValueManager({ attribute }: { attribute: AttributeDetail }) {
  const [newValue, setNewValue] = useState("");
  const [newHex, setNewHex] = useState("#");
  const [newImage, setNewImage] = useState<Media | null>(null);

  const addValue = useAddAttributeValue();
  const deleteValue = useDeleteAttributeValue();

  const isColour = attribute.type === "COLOUR_SWATCH";
  const isImage = attribute.type === "IMAGE_SWATCH";

  const resetForm = () => {
    setNewValue("");
    setNewHex("#");
    setNewImage(null);
  };

  const handleAdd = () => {
    if (!newValue.trim()) {
      toast.error("Enter a value name");
      return;
    }
    if (isColour && !HEX_PATTERN.test(newHex.trim())) {
      toast.error('Enter a valid 6-digit hex color (e.g. "#FF5733")');
      return;
    }
    if (isImage && !newImage) {
      toast.error("Choose an image for this value");
      return;
    }

    const referenceValue = isColour ? newHex.trim() : isImage ? newImage!.id : undefined;

    addValue.mutate(
      { attributeId: attribute.id, value: newValue.trim(), referenceValue },
      {
        onSuccess: () => {
          toast.success(`Value "${newValue.trim()}" added`);
          resetForm();
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to add value"),
      }
    );
  };

  const handleDelete = (valueId: string, label: string) => {
    if (!window.confirm(`Delete value "${label}"? This can't be undone.`)) return;
    deleteValue.mutate(
      { attributeId: attribute.id, valueId },
      {
        onSuccess: () => toast.success(`Value "${label}" deleted`),
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete value"),
      }
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Values</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {attribute.values.length === 0 ? (
          <p className="text-sm text-muted-foreground">No values yet.</p>
        ) : (
          <div className="space-y-2">
            {attribute.values.map((v) => (
              <div key={v.id} className="flex items-center gap-3 rounded-md border p-2">
                {isColour ? (
                  <div
                    className="size-8 shrink-0 rounded border"
                    style={{ backgroundColor: v.referenceValue ?? undefined }}
                  />
                ) : null}
                {isImage && v.referenceValue ? <ImageSwatchThumb mediaId={v.referenceValue} /> : null}
                <span className="flex-1 text-sm">{v.value}</span>
                <span className="text-xs text-muted-foreground">{v.slug}</span>
                <Can permission="attribute:delete">
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => handleDelete(v.id, v.value)}
                    disabled={deleteValue.isPending}
                  >
                    <Trash2Icon className="size-3.5" />
                  </Button>
                </Can>
              </div>
            ))}
          </div>
        )}

        <Can permission="attribute:update">
          <div className="flex flex-wrap items-end gap-2 border-t pt-3">
            <div className="min-w-40 flex-1 space-y-1">
              <Label htmlFor="new-value">New value</Label>
              <Input
                id="new-value"
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="e.g. Red"
              />
            </div>
            {isColour ? (
              <div className="space-y-1">
                <Label htmlFor="new-hex">Hex</Label>
                <div className="flex items-center gap-2">
                  <div className="size-8 rounded border" style={{ backgroundColor: newHex }} />
                  <Input
                    id="new-hex"
                    value={newHex}
                    onChange={(e) => setNewHex(e.target.value)}
                    className="w-28"
                    placeholder="#ff0000"
                  />
                </div>
              </div>
            ) : null}
            {isImage ? (
              <div className="flex items-center gap-2">
                {newImage ? (
                  <Image
                    src={mediaUrl(newImage.thumbnailUrl ?? newImage.url) ?? ""}
                    alt=""
                    width={32}
                    height={32}
                    className="size-8 rounded border object-cover"
                  />
                ) : null}
                <MediaPickerDialog onSelect={setNewImage}>
                  {newImage ? "Change image" : "Choose image"}
                </MediaPickerDialog>
              </div>
            ) : null}
            <Button type="button" onClick={handleAdd} disabled={addValue.isPending}>
              {addValue.isPending ? "Adding..." : "Add value"}
            </Button>
          </div>
        </Can>
      </CardContent>
    </Card>
  );
}
