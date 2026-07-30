"use client";

import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardDescription, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { UserListItem } from "@/lib/api/users";

const SERIES_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

interface RoleDistributionChartProps {
  users: UserListItem[] | undefined;
  isLoading: boolean;
}

export function RoleDistributionChart({ users, isLoading }: RoleDistributionChartProps) {
  const counts = new Map<string, number>();
  for (const user of users ?? []) {
    counts.set(user.role.name, (counts.get(user.role.name) ?? 0) + 1);
  }
  const data = Array.from(counts, ([name, value]) => ({ name, value }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Users by role</CardTitle>
        <CardDescription>Distribution of active accounts across roles.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-56 w-full" />
        ) : data.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">No users yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={224}>
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={56}
                outerRadius={84}
                paddingAngle={2}
                cornerRadius={4}
                strokeWidth={0}
              >
                {data.map((entry, index) => (
                  <Cell key={entry.name} fill={SERIES_COLORS[index % SERIES_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border)",
                  background: "var(--popover)",
                  color: "var(--popover-foreground)",
                  fontSize: 13,
                }}
              />
              <Legend verticalAlign="bottom" height={32} iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
