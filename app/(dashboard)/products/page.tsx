"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { PlusIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Can } from "@/components/can";
import { LinkButton } from "@/components/link-button";
import { ListPageHeader } from "@/components/list-page-header";
import { ListToolbar } from "@/components/list-toolbar";
import { DataPager } from "@/components/data-pager";
import { EmptyState, ErrorState, LoadingState } from "@/components/data-state";
import { useBrands } from "@/lib/api/brands";
import { mediaUrl } from "@/lib/api/media";
import { useDeleteProduct, useProducts } from "@/lib/api/products";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ApiError } from "@/lib/api-client";

const ALL_VALUE = "__all__";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [brandId, setBrandId] = useState<string | undefined>(undefined);
  const [active, setActive] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const { data: brandsData } = useBrands({ page: 1, pageSize: 100 });
  const { data, isLoading, isError, error } = useProducts({
    search: debouncedSearch,
    brandId,
    active: active === ALL_VALUE ? undefined : active === "active",
    page,
  });
  const deleteProduct = useDeleteProduct();

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete product "${name}"? This can't be undone.`)) return;
    deleteProduct.mutate(id, {
      onSuccess: () => toast.success(`Product "${name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete product"),
    });
  };

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Products"
        description="Manage the product catalog."
        action={
          <Can permission="product:create">
            <LinkButton href="/products/new">
              <PlusIcon />
              New Product
            </LinkButton>
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
        <Select
          value={brandId ?? ALL_VALUE}
          onValueChange={(value) => {
            setBrandId(value === ALL_VALUE ? undefined : (value as string));
            setPage(1);
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All brands" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All brands</SelectItem>
            {brandsData?.brands.map((brand) => (
              <SelectItem key={brand.id} value={brand.id}>
                {brand.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={active}
          onValueChange={(value) => {
            setActive(value as string);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </ListToolbar>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.products.length === 0 ? (
        <EmptyState title="No products found" description="Create a product to get started." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1" />
                <TableHead>Name</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Categories</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-1" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    {product.thumbnail ? (
                      <Image
                        src={mediaUrl(product.thumbnail.thumbnailUrl ?? product.thumbnail.url) ?? ""}
                        alt=""
                        width={40}
                        height={40}
                        className="size-10 rounded-md border object-cover"
                      />
                    ) : (
                      <div className="size-10 rounded-md border bg-muted" />
                    )}
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link href={`/products/${product.id}`} className="hover:underline">
                      {product.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{product.sku}</TableCell>
                  <TableCell className="text-muted-foreground">{product.brand?.name ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.categories.length === 0
                      ? "—"
                      : product.categories.map((c) => c.name).join(", ")}
                  </TableCell>
                  <TableCell>
                    {product.hasVariants ? (
                      <Badge variant="secondary">Variants</Badge>
                    ) : product.price !== null ? (
                      `$${Number(product.price).toFixed(2)}`
                    ) : (
                      "—"
                    )}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {product.hasVariants ? (
                      <span className="text-xs">Per variant</span>
                    ) : (
                      (product.stock ?? "—")
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.isActive ? "default" : "outline"}>
                      {product.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Can permission="product:delete">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deleteProduct.isPending}
                      >
                        <Trash2Icon />
                      </Button>
                    </Can>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
