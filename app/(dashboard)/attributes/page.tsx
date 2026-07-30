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
import { useAttributes, useDeleteAttribute, type AttributeType } from "@/lib/api/attributes";
import { useDebouncedValue } from "@/lib/use-debounced-value";
import { ApiError } from "@/lib/api-client";

const ALL_VALUE = "__all__";

const TYPE_LABELS: Record<AttributeType, string> = {
  DROPDOWN: "Dropdown",
  RADIO: "Radio",
  CHECKBOX: "Checkbox",
  COLOUR_SWATCH: "Colour Swatch",
  IMAGE_SWATCH: "Image Swatch",
};

export default function AttributesPage() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);
  const { data, isLoading, isError, error } = useAttributes({
    search: debouncedSearch,
    type: type === ALL_VALUE ? undefined : (type as AttributeType),
    page,
  });
  const deleteAttribute = useDeleteAttribute();

  const handleDelete = (id: string, name: string) => {
    if (!window.confirm(`Delete attribute "${name}"? This can't be undone.`)) return;
    deleteAttribute.mutate(id, {
      onSuccess: () => toast.success(`Attribute "${name}" deleted`),
      onError: (err) => toast.error(err instanceof ApiError ? err.message : "Failed to delete attribute"),
    });
  };

  return (
    <div className="space-y-4">
      <ListPageHeader
        title="Attributes"
        description="Define product attributes and their selectable values."
        action={
          <Can permission="attribute:create">
            <LinkButton href="/attributes/new">
              <PlusIcon />
              New Attribute
            </LinkButton>
          </Can>
        }
      />

      <ListToolbar>
        <Input
          placeholder="Search attributes..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />
        <Select
          value={type}
          onValueChange={(value) => {
            setType(value as string);
            setPage(1);
          }}
        >
          <SelectTrigger className="w-44">
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All types</SelectItem>
            {Object.entries(TYPE_LABELS).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ListToolbar>

      {isLoading ? (
        <LoadingState />
      ) : isError ? (
        <ErrorState error={error} />
      ) : !data || data.attributes.length === 0 ? (
        <EmptyState title="No attributes found" description="Create an attribute to get started." />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Variant</TableHead>
                <TableHead className="w-1" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.attributes.map((attribute) => (
                <TableRow key={attribute.id}>
                  <TableCell className="font-medium">
                    <Link href={`/attributes/${attribute.id}`} className="hover:underline">
                      {attribute.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{attribute.slug}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{TYPE_LABELS[attribute.type]}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{attribute.isVariant ? "Yes" : "No"}</TableCell>
                  <TableCell className="text-right">
                    <Can permission="attribute:delete">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDelete(attribute.id, attribute.name)}
                        disabled={deleteAttribute.isPending}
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
