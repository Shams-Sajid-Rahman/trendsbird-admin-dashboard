import type { ReactNode } from "react";

interface ListPageHeaderProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function ListPageHeader({ title, description, action }: ListPageHeaderProps) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
