import { BrandForm } from "@/components/brand-form";

export default function NewBrandPage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">New Brand</h1>
      <BrandForm />
    </div>
  );
}
