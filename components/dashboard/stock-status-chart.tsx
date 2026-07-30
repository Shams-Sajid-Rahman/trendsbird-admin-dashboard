"use client";

import { Bar, BarChart, Cell, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProductListItem, StockStatus } from "@/lib/api/products";

const STATUS_LABEL: Record<StockStatus | "UNSPECIFIED", string> = {
  IN_STOCK: "In stock",
  LOW_STOCK: "Low stock",
  OUT_OF_STOCK: "Out of stock",
  UNSPECIFIED: "Unspecified",
};

const STATUS_COLOR: Record<StockStatus | "UNSPECIFIED", string> = {
  IN_STOCK: "var(--chart-3)",
  LOW_STOCK: "var(--chart-4)",
  OUT_OF_STOCK: "var(--chart-2)",
  UNSPECIFIED: "var(--chart-1)",
};

interface StockStatusChartProps {
  products: ProductListItem[] | undefined;
  isLoading: boolean;
}

export function StockStatusChart({ products, isLoading }: StockStatusChartProps) {
  const counts = new Map<StockStatus | "UNSPECIFIED", number>();
  for (const product of products ?? []) {
    const key = product.stockStatus ?? "UNSPECIFIED";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const data = Array.from(counts, ([status, value]) => ({
    status,
    name: STATUS_LABEL[status],
    value,
    fill: STATUS_COLOR[status],
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Products by stock status</CardTitle>
        <CardDescription>Current inventory health across the catalog.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : data.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">No products yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={224}>
            <BarChart data={data} barCategoryGap="20%">
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis
                dataKey="name"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                width={28}
              />
              <Tooltip
                cursor={{ fill: "var(--accent)" }}
                contentStyle={{
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  fontSize: 13,
                }}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={56}>
                {data.map((entry) => (
                  <Cell key={entry.status} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
