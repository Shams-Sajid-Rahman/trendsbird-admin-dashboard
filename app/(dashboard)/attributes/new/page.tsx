import { AttributeForm } from "@/components/attribute-form";

export default function NewAttributePage() {
  return (
    <div className="max-w-3xl space-y-4">
      <h1 className="text-2xl font-semibold">New Attribute</h1>
      <AttributeForm />
    </div>
  );
}
