"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ErrorState, LoadingState } from "@/components/data-state";
import { BrandSelect } from "@/components/brand-select";
import { CategoryMultiSelect } from "@/components/category-multi-select";
import { ProductMediaManager, type ProductMediaDraft } from "@/components/product-media-manager";
import { ProductVariantBuilder } from "@/components/product-variant-builder";
import { useCreateProduct, useProduct, useUpdateProduct, type ProductDetail } from "@/lib/api/products";
import { ApiError, fieldError } from "@/lib/api-client";

export function ProductForm({ productId }: { productId?: string }) {
  const isEdit = !!productId;
  const { data: productResult, isLoading, isError, error } = useProduct(productId);

  if (isEdit && isLoading) return <LoadingState />;
  if (isEdit && isError) return <ErrorState error={error} />;

  return (
    <ProductFormFields
      key={productResult?.data?.id ?? "new"}
      productId={productId}
      initialProduct={productResult?.data}
    />
  );
}

function ProductFormFields({
  productId,
  initialProduct,
}: {
  productId?: string;
  initialProduct?: ProductDetail;
}) {
  const isEdit = !!productId;
  const router = useRouter();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const [activeTab, setActiveTab] = useState("details");

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(isEdit);
  const [sku, setSku] = useState(initialProduct?.sku ?? "");
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [shortDescription, setShortDescription] = useState(initialProduct?.shortDescription ?? "");
  const [hasVariants, setHasVariants] = useState(initialProduct?.hasVariants ?? false);
  const [price, setPrice] = useState(initialProduct?.price ?? "");
  const [salePrice, setSalePrice] = useState(initialProduct?.salePrice ?? "");
  const [stock, setStock] = useState(initialProduct?.stock !== undefined && initialProduct?.stock !== null ? String(initialProduct.stock) : "");
  const [weight, setWeight] = useState(initialProduct?.weight ?? "");
  const [isActive, setIsActive] = useState(initialProduct?.isActive ?? true);
  const [isFeatured, setIsFeatured] = useState(initialProduct?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initialProduct?.sortOrder ?? 0);
  const [brandId, setBrandId] = useState<string | null>(initialProduct?.brandId ?? null);
  const [categoryIds, setCategoryIds] = useState<Set<string>>(
    new Set(initialProduct?.categories.map((c) => c.id) ?? [])
  );
  const [mediaItems, setMediaItems] = useState<ProductMediaDraft[]>(
    initialProduct?.media.map((m) => ({
      mediaId: m.mediaId,
      media: m.media,
      isThumbnail: m.isThumbnail,
      isGallery: m.isGallery,
      sortOrder: m.sortOrder,
    })) ?? []
  );
  const [submitError, setSubmitError] = useState<unknown>(null);

  const isSaving = createProduct.isPending || updateProduct.isPending;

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

  const mediaPayload = mediaItems.map((item) => ({
    mediaId: item.mediaId,
    isThumbnail: item.isThumbnail,
    isGallery: item.isGallery,
    sortOrder: item.sortOrder,
  }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!isEdit) {
      createProduct.mutate(
        {
          name,
          slug: slug || undefined,
          sku,
          description: description || undefined,
          shortDescription: shortDescription || undefined,
          hasVariants,
          ...(!hasVariants
            ? {
                price: price ? Number(price) : undefined,
                salePrice: salePrice ? Number(salePrice) : undefined,
                stock: stock ? Number(stock) : undefined,
              }
            : {}),
          weight: weight ? Number(weight) : undefined,
          isActive,
          isFeatured,
          sortOrder,
          brandId: brandId ?? undefined,
          categoryIds: Array.from(categoryIds),
          media: mediaPayload,
        },
        {
          onSuccess: (result) => {
            toast.success(`Product "${result.data.name}" created`);
            router.push(`/products/${result.data.id}`);
          },
          onError: (err) => {
            setSubmitError(err);
            toast.error(err instanceof ApiError ? err.message : "Failed to create product");
          },
        }
      );
      return;
    }

    updateProduct.mutate(
      {
        id: productId!,
        name,
        slug,
        sku,
        description,
        shortDescription,
        hasVariants,
        price: hasVariants ? null : price ? Number(price) : null,
        salePrice: hasVariants ? null : salePrice ? Number(salePrice) : null,
        stock: hasVariants ? null : stock ? Number(stock) : null,
        weight: weight ? Number(weight) : null,
        isActive,
        isFeatured,
        sortOrder,
        brandId,
        categoryIds: Array.from(categoryIds),
        media: mediaPayload,
      },
      {
        onSuccess: () => toast.success("Product updated"),
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to update product");
        },
      }
    );
  };

  return (
    <div className="max-w-4xl space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as string)}>
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="brand-categories">Brand & Categories</TabsTrigger>
            <TabsTrigger value="media-variants">Media & Variants</TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" value={name} onChange={(e) => handleNameChange(e.target.value)} required />
                    {fieldError(submitError, "name") ? (
                      <p className="text-sm text-destructive">{fieldError(submitError, "name")}</p>
                    ) : null}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU</Label>
                    <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} required />
                    {fieldError(submitError, "sku") ? (
                      <p className="text-sm text-destructive">{fieldError(submitError, "sku")}</p>
                    ) : null}
                  </div>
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
                <div className="space-y-2">
                  <Label htmlFor="shortDescription">Short description</Label>
                  <Input
                    id="shortDescription"
                    value={shortDescription}
                    onChange={(e) => setShortDescription(e.target.value)}
                  />
                  {fieldError(submitError, "shortDescription") ? (
                    <p className="text-sm text-destructive">{fieldError(submitError, "shortDescription")}</p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                  {fieldError(submitError, "description") ? (
                    <p className="text-sm text-destructive">{fieldError(submitError, "description")}</p>
                  ) : null}
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
                  <Label htmlFor="hasVariants">This product has variants</Label>
                  <Switch id="hasVariants" checked={hasVariants} onCheckedChange={setHasVariants} />
                </div>

                {!hasVariants ? (
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="price">Price</Label>
                      <Input id="price" type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
                      {fieldError(submitError, "price") ? (
                        <p className="text-sm text-destructive">{fieldError(submitError, "price")}</p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="salePrice">Sale price</Label>
                      <Input
                        id="salePrice"
                        type="number"
                        value={salePrice}
                        onChange={(e) => setSalePrice(e.target.value)}
                      />
                      {fieldError(submitError, "salePrice") ? (
                        <p className="text-sm text-destructive">{fieldError(submitError, "salePrice")}</p>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stock">Stock</Label>
                      <Input id="stock" type="number" value={stock} onChange={(e) => setStock(e.target.value)} />
                      {fieldError(submitError, "stock") ? (
                        <p className="text-sm text-destructive">{fieldError(submitError, "stock")}</p>
                      ) : null}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Price and stock are managed per-variant in the Media & Variants tab.
                  </p>
                )}

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight</Label>
                    <Input id="weight" type="number" value={weight} onChange={(e) => setWeight(e.target.value)} />
                    {fieldError(submitError, "weight") ? (
                      <p className="text-sm text-destructive">{fieldError(submitError, "weight")}</p>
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
                    <Label htmlFor="isActive">Active</Label>
                    <Switch id="isActive" checked={isActive} onCheckedChange={setIsActive} />
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border bg-input/20 px-3 py-2.5">
                    <Label htmlFor="isFeatured">Featured</Label>
                    <Switch id="isFeatured" checked={isFeatured} onCheckedChange={setIsFeatured} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="brand-categories">
            <Card>
              <CardHeader>
                <CardTitle>Brand & Categories</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Brand</Label>
                  <BrandSelect value={brandId} onChange={setBrandId} />
                  {fieldError(submitError, "brandId") ? (
                    <p className="text-sm text-destructive">{fieldError(submitError, "brandId")}</p>
                  ) : null}
                </div>
                <div className="space-y-2">
                  <Label>Categories</Label>
                  <CategoryMultiSelect selected={categoryIds} onChange={setCategoryIds} />
                  {fieldError(submitError, "categoryIds") ? (
                    <p className="text-sm text-destructive">{fieldError(submitError, "categoryIds")}</p>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="media-variants" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
              </CardHeader>
              <CardContent>
                <ProductMediaManager items={mediaItems} onChange={setMediaItems} />
              </CardContent>
            </Card>

            {isEdit && hasVariants && initialProduct ? (
              <ProductVariantBuilder productId={productId!} variants={initialProduct.variants} />
            ) : null}

            {!isEdit && hasVariants ? (
              <p className="text-sm text-muted-foreground">
                Save the product first, then generate variant combinations here.
              </p>
            ) : null}
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.push("/products")}>
            Cancel
          </Button>
          <Button type="submit" variant="gradient" disabled={isSaving}>
            {isSaving ? "Saving..." : isEdit ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>
    </div>
  );
}
