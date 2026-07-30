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
import { MediaPickerDialog } from "@/components/media-picker-dialog";
import { useBrand, useCreateBrand, useUpdateBrand, type Brand } from "@/lib/api/brands";
import { mediaUrl, useMediaItem, type Media } from "@/lib/api/media";
import { ApiError, fieldError } from "@/lib/api-client";

export function BrandForm({ brandId }: { brandId?: string }) {
  const isEdit = !!brandId;
  const { data: brandResult, isLoading, isError, error } = useBrand(brandId);

  if (isEdit && isLoading) return <LoadingState />;
  if (isEdit && isError) return <ErrorState error={error} />;

  return <BrandFormFields key={brandResult?.data?.id ?? "new"} brandId={brandId} initialBrand={brandResult?.data} />;
}

function BrandFormFields({ brandId, initialBrand }: { brandId?: string; initialBrand?: Brand }) {
  const isEdit = !!brandId;
  const router = useRouter();

  const createBrand = useCreateBrand();
  const updateBrand = useUpdateBrand();

  const [name, setName] = useState(initialBrand?.name ?? "");
  const [slug, setSlug] = useState(initialBrand?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [description, setDescription] = useState(initialBrand?.description ?? "");
  const [isActive, setIsActive] = useState(initialBrand?.isActive ?? true);
  const [logoOverride, setLogoOverride] = useState<{ id: string | null; media: Media | null } | undefined>(
    undefined
  );
  const [submitError, setSubmitError] = useState<unknown>(null);

  const { data: existingLogo } = useMediaItem(initialBrand?.logoId ?? undefined);
  const logo = logoOverride ? logoOverride.media : existingLogo?.data ?? null;
  const logoId = logoOverride ? logoOverride.id : initialBrand?.logoId ?? null;

  const isSaving = createBrand.isPending || updateBrand.isPending;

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

  const handleSelectLogo = (media: Media) => {
    setLogoOverride({ id: media.id, media });
  };

  const handleRemoveLogo = () => {
    setLogoOverride({ id: null, media: null });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isEdit) {
      createBrand.mutate(
        {
          name,
          slug: slug || undefined,
          description: description || undefined,
          logoId: logoId ?? undefined,
          isActive,
        },
        {
          onSuccess: (result) => {
            toast.success(`Brand "${result.data.name}" created`);
            router.push(`/brands/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create brand");
          },
        }
      );
      return;
    }

    updateBrand.mutate(
      { id: brandId!, name, slug, description, logoId, isActive },
      {
        onSuccess: () => toast.success("Brand updated"),
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to update brand");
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
            <Label>Logo</Label>
            <div className="flex items-center gap-3">
              {logo ? (
                <div className="relative size-16">
                  <Image
                    src={mediaUrl(logo.thumbnailUrl ?? logo.url) ?? ""}
                    alt={logo.altText ?? ""}
                    fill
                    className="rounded-lg border border-border object-cover shadow-sm"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className="absolute -top-1.5 -right-1.5 rounded-full bg-destructive p-0.5 text-destructive-foreground shadow-sm"
                  >
                    <XIcon className="size-3" />
                  </button>
                </div>
              ) : (
                <div className="flex size-16 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground">
                  No logo
                </div>
              )}
              <MediaPickerDialog onSelect={handleSelectLogo}>
                {logo ? "Change logo" : "Choose from library"}
              </MediaPickerDialog>
            </div>
            {fieldError(submitError, "logoId") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "logoId")}</p>
            ) : null}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
            <Label htmlFor="isActive">Active</Label>
            <Switch id="isActive" checked={isActive} onCheckedChange={setIsActive} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.push("/brands")}>
          Cancel
        </Button>
        <Button type="submit" variant="gradient" disabled={isSaving}>
          {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create brand"}
        </Button>
      </div>
    </form>
  );
}
