"use client";

import { useState } from "react";
import { Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Can } from "@/components/can";
import { useAttributeDetails, useAttributes } from "@/lib/api/attributes";
import {
  useDeleteVariant,
  useGenerateVariants,
  useUpdateVariant,
  type ProductVariant,
} from "@/lib/api/products";
import { ApiError } from "@/lib/api-client";

interface ProductVariantBuilderProps {
  productId: string;
  variants: ProductVariant[];
}

function ExistingVariantRow({ productId, variant }: { productId: string; variant: ProductVariant }) {
  const [sku, setSku] = useState(variant.sku);
  const [price, setPrice] = useState(variant.price ?? "");
  const [stock, setStock] = useState(variant.stock ?? 0);
  const updateVariant = useUpdateVariant();
  const deleteVariant = useDeleteVariant();

  const label = variant.attributeValues.map((v) => v.value).join(" / ");

  const handleBlurSave = (field: "sku" | "price" | "stock", value: string | number) => {
    const body: Record<string, unknown> = {};
    if (field === "sku" && value !== variant.sku) body.sku = value;
    if (field === "price" && String(value) !== (variant.price ?? "")) body.price = value === "" ? undefined : Number(value);
    if (field === "stock" && Number(value) !== variant.stock) body.stock = Number(value);
    if (Object.keys(body).length === 0) return;

    updateVariant.mutate(
      { productId, variantId: variant.id, ...body },
      { onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update variant") }
    );
  };

  const handleDelete = () => {
    if (!window.confirm(`Delete variant "${label}"? This can't be undone.`)) return;
    deleteVariant.mutate(
      { productId, variantId: variant.id },
      {
        onSuccess: () => toast.success("Variant deleted"),
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete variant"),
      }
    );
  };

  return (
    <TableRow>
      <TableCell className="font-medium">{label}</TableCell>
      <TableCell>
        <Input
          value={sku}
          onChange={(e) => setSku(e.target.value)}
          onBlur={(e) => handleBlurSave("sku", e.target.value)}
          className="h-8 w-36"
        />
      </TableCell>
      <TableCell>
        <Input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onBlur={(e) => handleBlurSave("price", e.target.value)}
          className="h-8 w-24"
        />
      </TableCell>
      <TableCell>
        <Input
          type="number"
          value={stock}
          onChange={(e) => setStock(Number(e.target.value) || 0)}
          onBlur={(e) => handleBlurSave("stock", e.target.value)}
          className="h-8 w-20"
        />
      </TableCell>
      <TableCell>
        <Badge variant="outline">{variant.stockStatus ?? "—"}</Badge>
      </TableCell>
      <TableCell>
        <Switch
          checked={variant.isActive}
          onCheckedChange={(checked) =>
            updateVariant.mutate(
              { productId, variantId: variant.id, isActive: checked },
              { onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to update variant") }
            )
          }
        />
      </TableCell>
      <TableCell className="text-right">
        <Can permission="product:delete">
          <Button variant="ghost" size="icon-sm" onClick={handleDelete} disabled={deleteVariant.isPending}>
            <Trash2Icon />
          </Button>
        </Can>
      </TableCell>
    </TableRow>
  );
}

export function ProductVariantBuilder({ productId, variants }: ProductVariantBuilderProps) {
  const { data: attributesResult } = useAttributes({ page: 1, pageSize: 100 });
  const variantAttributes = (attributesResult?.attributes ?? []).filter((a) => a.isVariant);

  const [selectedAttributeIds, setSelectedAttributeIds] = useState<string[]>([]);
  const [selectedValueIds, setSelectedValueIds] = useState<Record<string, Set<string>>>({});
  const [skuPrefix, setSkuPrefix] = useState("");
  const [defaultPrice, setDefaultPrice] = useState("");
  const [defaultStock, setDefaultStock] = useState("");

  const attributeDetails = useAttributeDetails(selectedAttributeIds);
  const generateVariants = useGenerateVariants();

  const toggleAttribute = (attributeId: string, checked: boolean) => {
    setSelectedAttributeIds((prev) =>
      checked ? [...prev, attributeId] : prev.filter((id) => id !== attributeId)
    );
    setSelectedValueIds((prev) => {
      const next = { ...prev };
      if (!checked) delete next[attributeId];
      return next;
    });
  };

  const toggleValue = (attributeId: string, valueId: string, checked: boolean) => {
    setSelectedValueIds((prev) => {
      const current = new Set(prev[attributeId] ?? []);
      if (checked) current.add(valueId);
      else current.delete(valueId);
      return { ...prev, [attributeId]: current };
    });
  };

  const groups = selectedAttributeIds
    .map((id) => ({ attributeId: id, attributeValueIds: Array.from(selectedValueIds[id] ?? []) }))
    .filter((g) => g.attributeValueIds.length > 0);

  const combinationCount = groups.length > 0 ? groups.reduce((acc, g) => acc * g.attributeValueIds.length, 1) : 0;

  const handleGenerate = () => {
    if (groups.length !== selectedAttributeIds.length || groups.length === 0) {
      toast.error("Select at least one value for every chosen attribute");
      return;
    }
    if (!skuPrefix.trim()) {
      toast.error("Enter a SKU prefix");
      return;
    }

    generateVariants.mutate(
      {
        productId,
        attributeGroups: groups,
        skuPrefix: skuPrefix.trim(),
        defaults: {
          ...(defaultPrice ? { price: Number(defaultPrice) } : {}),
          ...(defaultStock ? { stock: Number(defaultStock) } : {}),
        },
      },
      {
        onSuccess: (result) => {
          toast.success(`Generated ${result.data.variants.length - variants.length} variant(s)`);
          setSelectedAttributeIds([]);
          setSelectedValueIds({});
          setSkuPrefix("");
          setDefaultPrice("");
          setDefaultStock("");
        },
        onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to generate variants"),
      }
    );
  };

  return (
    <div className="space-y-4">
      {variants.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Existing variants</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Combination</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="w-1" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {variants.map((variant) => (
                  <ExistingVariantRow key={variant.id} productId={productId} variant={variant} />
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : null}

      <Can permission="product:update">
        <Card>
          <CardHeader>
            <CardTitle>Generate variants</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {variantAttributes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No variant-capable attributes exist yet. Create one on the Attributes screen first.
              </p>
            ) : (
              <div className="space-y-3">
                {variantAttributes.map((attribute) => {
                  const isSelected = selectedAttributeIds.includes(attribute.id);
                  const detail = attributeDetails[selectedAttributeIds.indexOf(attribute.id)]?.data?.data;
                  return (
                    <div key={attribute.id} className="rounded-md border p-3">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          id={`attr-${attribute.id}`}
                          checked={isSelected}
                          onCheckedChange={(checked) => toggleAttribute(attribute.id, checked === true)}
                        />
                        <Label htmlFor={`attr-${attribute.id}`}>{attribute.name}</Label>
                      </div>
                      {isSelected ? (
                        <div className="mt-2 flex flex-wrap gap-3 pl-6">
                          {detail?.values.map((value) => (
                            <div key={value.id} className="flex items-center gap-1.5">
                              <Checkbox
                                id={`val-${value.id}`}
                                checked={selectedValueIds[attribute.id]?.has(value.id) ?? false}
                                onCheckedChange={(checked) =>
                                  toggleValue(attribute.id, value.id, checked === true)
                                }
                              />
                              <Label htmlFor={`val-${value.id}`} className="text-sm font-normal">
                                {value.value}
                              </Label>
                            </div>
                          )) ?? <span className="text-sm text-muted-foreground">Loading values...</span>}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}

            {combinationCount > 0 ? (
              <p className="text-sm text-muted-foreground">
                This will generate <strong>{combinationCount}</strong> variant combination
                {combinationCount === 1 ? "" : "s"}.
              </p>
            ) : null}

            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-1">
                <Label htmlFor="sku-prefix">SKU prefix</Label>
                <Input
                  id="sku-prefix"
                  value={skuPrefix}
                  onChange={(e) => setSkuPrefix(e.target.value)}
                  className="w-36"
                  placeholder="e.g. TSHIRT"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="default-price">Default price</Label>
                <Input
                  id="default-price"
                  type="number"
                  value={defaultPrice}
                  onChange={(e) => setDefaultPrice(e.target.value)}
                  className="w-28"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="default-stock">Default stock</Label>
                <Input
                  id="default-stock"
                  type="number"
                  value={defaultStock}
                  onChange={(e) => setDefaultStock(e.target.value)}
                  className="w-28"
                />
              </div>
              <Button type="button" onClick={handleGenerate} disabled={generateVariants.isPending}>
                {generateVariants.isPending ? "Generating..." : "Generate variants"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </Can>
    </div>
  );
}
