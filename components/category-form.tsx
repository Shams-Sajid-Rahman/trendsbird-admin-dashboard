"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/data-state";
import { CategoryParentPicker } from "@/components/category-parent-picker";
import { MediaPickerDialog } from "@/components/media-picker-dialog";
import { useCategory, useCreateCategory, useUpdateCategory, type Category } from "@/lib/api/categories";
import { mediaUrl, useMediaItem, type Media } from "@/lib/api/media";
import { ApiError, fieldError } from "@/lib/api-client";

interface CategoryFormProps {
  categoryId?: string;
  initialParentId?: string | null;
}

export function CategoryForm({ categoryId, initialParentId }: CategoryFormProps) {
  const isEdit = !!categoryId;
  const { data: categoryResult, isLoading, isError, error } = useCategory(categoryId);

  if (isEdit && isLoading) return <LoadingState />;
  if (isEdit && isError) return <ErrorState error={error} />;

  return (
    <CategoryFormFields
      key={categoryResult?.data?.id ?? "new"}
      categoryId={categoryId}
      initialCategory={categoryResult?.data}
      initialParentId={initialParentId}
    />
  );
}

function CategoryFormFields({
  categoryId,
  initialCategory,
  initialParentId,
}: {
  categoryId?: string;
  initialCategory?: Category;
  initialParentId?: string | null;
}) {
  const isEdit = !!categoryId;
  const router = useRouter();

  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  const [name, setName] = useState(initialCategory?.name ?? "");
  const [slug, setSlug] = useState(initialCategory?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(initialCategory?.description ?? "");
  const [parentCategoryId, setParentCategoryId] = useState<string | null>(
    initialCategory?.parentCategoryId ?? initialParentId ?? null
  );
  const [isActive, setIsActive] = useState(initialCategory?.isActive ?? true);
  const [sortOrder, setSortOrder] = useState(initialCategory?.sortOrder ?? 0);
  const [imageOverride, setImageOverride] = useState<{ id: string | null; media: Media | null } | undefined>(
    undefined
  );
  const [submitError, setSubmitError] = useState<unknown>(null);

  const { data: existingImage } = useMediaItem(initialCategory?.imageId ?? undefined);
  const image = imageOverride ? imageOverride.media : existingImage?.data ?? null;
  const imageId = imageOverride ? imageOverride.id : initialCategory?.imageId ?? null;

  const isSaving = createCategory.isPending || updateCategory.isPending;

  const handleSelectImage = (media: Media) => {
    setImageOverride({ id: media.id, media });
  };

  const handleRemoveImage = () => {
    setImageOverride({ id: null, media: null });
  };

  const handleNameChange = (next: string) => {
    setName(next);
    if (!slugTouched) {
      setSlug(
        next
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isEdit) {
      createCategory.mutate(
        {
          name,
          slug: slug || undefined,
          description: description || undefined,
          imageId: imageId ?? undefined,
          parentCategoryId: parentCategoryId ?? undefined,
          isActive,
          sortOrder,
        },
        {
          onSuccess: (result) => {
            toast.success(`Category "${result.data.name}" created`);
            router.push(`/categories/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create category");
          },
        }
      );
      return;
    }

    updateCategory.mutate(
      {
        id: categoryId!,
        name,
        slug,
        description,
        imageId,
        parentCategoryId,
        isActive,
        sortOrder,
      },
      {
        onSuccess: () => toast.success("Category updated"),
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to update category");
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => handleNameChange(e.target.value)} required />
              {fieldError(submitError, "name") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "name")}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="slug">Slug</Label>
              <Input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugTouched(true);
                }}
              />
              {fieldError(submitError, "slug") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "slug")}</p>
              ) : null}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
            {fieldError(submitError, "description") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "description")}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Image</Label>
            <div className="flex items-center gap-3">
              {image ? (
                <div className="relative size-16">
                  <Image
                    src={mediaUrl(image.thumbnailUrl ?? image.url) ?? ""}
                    alt={image.altText ?? ""}
                    fill
                    className="rounded-lg border border-border object-cover shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-destructive p-0.5 text-destructive-foreground shadow-sm"
                  >
                    <XIcon className="size-3" />
                  </button>
                </div>
              ) : (
                <div className="flex size-16 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                  No image
                </div>
              )}
              <MediaPickerDialog onSelect={handleSelectImage}>
                {image ? "Change image" : "Choose from library"}
              </MediaPickerDialog>
            </div>
            {fieldError(submitError, "imageId") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "imageId")}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Parent category</Label>
              <CategoryParentPicker
                value={parentCategoryId}
                onChange={setParentCategoryId}
                excludeId={categoryId}
              />
              {fieldError(submitError, "parentCategoryId") ? (
                <p className="text-sm text-destructive">{fieldError(submitError, "parentCategoryId")}</p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="sortOrder">Sort order</Label>
              <Input
                id="sortOrder"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
              />
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
            <Label htmlFor="isActive">Active</Label>
            <Switch id="isActive" checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/categories")}>
          Cancel
        </Button>
        <Button type="submit" variant="gradient" disabled={isSaving}>
          {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create category"}
        </Button>
      </div>
    </form>
  );
}
