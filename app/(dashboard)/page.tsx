"use client";

import { FolderTreeIcon, PackageIcon, TagIcon, UsersIcon } from "lucide-react";
import { Can } from "@/components/can";
import { useAuth } from "@/lib/auth-context";
import { useAnyPermission } from "@/lib/use-permission";
import { useUsers } from "@/lib/api/users";
import { useProducts } from "@/lib/api/products";
import { useBrands } from "@/lib/api/brands";
import { useCategoryTree, type CategoryTreeNode } from "@/lib/api/categories";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { RoleDistributionChart } from "@/components/dashboard/role-distribution-chart";
import { StockStatusChart } from "@/components/dashboard/stock-status-chart";

function countCategories(nodes: CategoryTreeNode[]): number {
  return nodes.reduce((sum, node) => sum + 1 + countCategories(node.children), 0);
}


function TotalUsersKpi() {
  const { data, isLoading } = useUsers({ page: 1, pageSize: 100 });
  return (
    <KpiCard label="Total users" value={data?.meta.total ?? null} icon={UsersIcon} isLoading={isLoading} />
  );
}

function TotalProductsKpi() {
  const { data, isLoading } = useProducts({ page: 1, pageSize: 100 });
  return (
    <KpiCard
      label="Total products"
      value={data?.meta.total ?? null}
      icon={PackageIcon}
      isLoading={isLoading}
    />
  );
}

function TotalBrandsKpi() {
  const { data, isLoading } = useBrands({ page: 1, pageSize: 1 });
  return (
    <KpiCard label="Total brands" value={data?.meta.total ?? null} icon={TagIcon} isLoading={isLoading} />
  );
}

function TotalCategoriesKpi() {
  const { data, isLoading } = useCategoryTree();
  return (
    <KpiCard
      label="Total categories"
      value={data ? countCategories(data.data) : null}
      icon={FolderTreeIcon}
      isLoading={isLoading}
    />
  );
}

function UsersByRole() {
  const { data, isLoading } = useUsers({ page: 1, pageSize: 100 });
  return <RoleDistributionChart users={data?.users} isLoading={isLoading} />;
}

function ProductsByStockStatus() {
  const { data, isLoading } = useProducts({ page: 1, pageSize: 100 });
  return <StockStatusChart products={data?.products} isLoading={isLoading} />;
}

export default function DashboardHomePage() {
  const { user } = useAuth();
  const canSeeAnyChart = useAnyPermission(["user:read", "product:read"]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Welcome{user ? `, ${user.name}` : ""}</h1>
        <p className="text-muted-foreground">
          Signed in as <span className="font-medium text-foreground">{user?.role.name}</span>. Here&apos;s
          what&apos;s happening across your catalog.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Can permission="user:read">
          <TotalUsersKpi />
        </Can>
        <Can permission="product:read">
          <TotalProductsKpi />
        </Can>
        <Can permission="brand:read">
          <TotalBrandsKpi />
        </Can>
        <Can permission="category:read">
          <TotalCategoriesKpi />
        </Can>
      </div>

      {canSeeAnyChart ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Can permission="user:read">
            <UsersByRole />
          </Can>
          <Can permission="product:read">
            <ProductsByStockStatus />
          </Can>
        </div>
      ) : null}
    </div>
  );
}
