"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, LoadingState } from "@/components/data-state";
import { AttributeValueManager } from "@/components/attribute-value-manager";
import {
  useAttribute,
  useCreateAttribute,
  useUpdateAttribute,
  type AttributeDetail,
  type AttributeType,
} from "@/lib/api/attributes";
import { ApiError, fieldError } from "@/lib/api-client";

const TYPE_OPTIONS: { value: AttributeType; label: string }[] = [
  { value: "DROPDOWN", label: "Dropdown" },
  { value: "RADIO", label: "Radio" },
  { value: "CHECKBOX", label: "Checkbox" },
  { value: "COLOUR_SWATCH", label: "Colour Swatch" },
  { value: "IMAGE_SWATCH", label: "Image Swatch" },
];

export function AttributeForm({ attributeId }: { attributeId?: string }) {
  const isEdit = !!attributeId;
  const { data: attributeResult, isLoading, isError, error } = useAttribute(attributeId);

  if (isEdit && isLoading) return <LoadingState />;
  if (isEdit && isError) return <ErrorState error={error} />;

  return (
    <AttributeFormFields
      key={attributeResult?.data?.id ?? "new"}
      attributeId={attributeId}
      initialAttribute={attributeResult?.data}
    />
  );
}

function AttributeFormFields({
  attributeId,
  initialAttribute,
}: {
  attributeId?: string;
  initialAttribute?: AttributeDetail;
}) {
  const isEdit = !!attributeId;
  const router = useRouter();

  const createAttribute = useCreateAttribute();
  const updateAttribute = useUpdateAttribute();

  const [name, setName] = useState(initialAttribute?.name ?? "");
  const [slug, setSlug] = useState(initialAttribute?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [type, setType] = useState<AttributeType>(initialAttribute?.type ?? "DROPDOWN");
  const [isVariant, setIsVariant] = useState(initialAttribute?.isVariant ?? true);
  const [sortOrder, setSortOrder] = useState(initialAttribute?.sortOrder ?? 0);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const isSaving = createAttribute.isPending || updateAttribute.isPending;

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
      createAttribute.mutate(
        { name, slug: slug || undefined, type, isVariant, sortOrder },
        {
          onSuccess: (result) => {
            toast.success(`Attribute "${result.data.name}" created`);
            router.push(`/attributes/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create attribute");
          },
        }
      );
      return;
    }

    updateAttribute.mutate(
      { id: attributeId!, name, slug, type, isVariant, sortOrder },
      {
        onSuccess: () => toast.success("Attribute updated"),
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to update attribute");
        },
      }
    );
  };

  return (
    <div className="max-w-xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-6">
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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select
                  items={TYPE_OPTIONS}
                  value={type}
                  onValueChange={(next) => setType(next as AttributeType)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TYPE_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
              <Label htmlFor="isVariant">Used for variants</Label>
              <Switch id="isVariant" checked={isVariant} onCheckedChange={setIsVariant} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push("/attributes")}>
            Cancel
          </Button>
          <Button type="submit" variant="gradient" disabled={isSaving}>
            {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create attribute"}
          </Button>
        </div>
      </form>

      {isEdit && initialAttribute ? <AttributeValueManager attribute={initialAttribute} /> : null}
    </div>
  );
}
