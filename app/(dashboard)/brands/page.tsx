"use client";

import { useState } from "react";
import Link from "next/link";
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
import { useBrands, useDeleteBrand } from "@/lib/api/brands";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ApiError } from "@/lib/api-client";

const ALL_VALUE = "__all__";

export default function BrandsPage() {
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = useBrands({
    search: debouncedSearch,
    active: active === ALL_VALUE ? undefined : active === "active",
    page,
  });
  const deleteBrand = useDeleteBrand();

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete brand "${name}"? This can't be undone.`)) return;
    deleteBrand.mutate(id, {
      onSuccess: () => toast.success(`Brand "${name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete brand"),
    });
  };

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Brands"
        description="Manage the brands products can be assigned to."
        action={
          <Can permission="brand:create">
            <LinkButton href="/brands/new">
              <PlusIcon />
              New Brand
            </LinkButton>
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search brands..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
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
      ) : !data || data.brands.length === 0 ? (
        <EmptyState title="No brands found" description="Create a brand to get started." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-1" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.brands.map((brand) => (
                <TableRow key={brand.id}>
                  <TableCell className="font-medium">
                    <Link href={`/brands/${brand.id}`} className="hover:underline">
                      {brand.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{brand.slug}</TableCell>
                  <TableCell className="text-muted-foreground">{brand.description ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={brand.isActive ? "default" : "outline"}>
                      {brand.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Can permission="brand:delete">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(brand.id, brand.name)}
                        disabled={deleteBrand.isPending}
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
