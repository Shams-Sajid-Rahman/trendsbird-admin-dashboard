"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface KpiCardProps {
  label: string;
  value: number | null;
  icon: ComponentType<{ className?: string }>;
  isLoading?: boolean;
}

export function KpiCard({ label, value, icon: Icon, isLoading }: KpiCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card>
        <CardContent className="flex items-center gap-4">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-brand text-primary-foreground shadow-sm shadow-primary/30">
            <Icon className="size-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm text-muted-foreground">{label}</span>
            {isLoading || value === null ? (
              <Skeleton className="mt-1 h-7 w-16" />
            ) : (
              <span className="font-heading text-2xl font-semibold tabular-nums">
                {value.toLocaleString()}
              </span>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
