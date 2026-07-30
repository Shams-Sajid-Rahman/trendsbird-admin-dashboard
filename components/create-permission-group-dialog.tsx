"use client";

import { useState } from "react";
import { PlusIcon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCreatePermissionGroup } from "@/lib/api/permissions";
import { ApiError, fieldError } from "@/lib/api-client";

const STANDARD_ACTIONS = ["create", "read", "update", "delete", "watch", "upload", "write", "approve", "status"];

function titleCase(slug: string): string {
  return slug
    .split(/[_-]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function CreatePermissionGroupDialog() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [customAction, setCustomAction] = useState("");
  const [customActions, setCustomActions] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState<unknown>(null);

  const createGroup = useCreatePermissionGroup();

  const reset = () => {
    setName("");
    setDescription("");
    setSelected(new Set());
    setCustomAction("");
    setCustomActions([]);
    setSubmitError(null);
  };

  const toggleAction = (action: string, checked: boolean) => {
    const next = new Set(selected);
    if (checked) next.add(action);
    else next.delete(action);
    setSelected(next);
  };

  const addCustomAction = () => {
    const slug = customAction.trim();
    if (!slug) return;
    if (!customActions.includes(slug)) {
      setCustomActions([...customActions, slug]);
    }
    setCustomAction("");
  };

  const removeCustomAction = (action: string) => {
    setCustomActions(customActions.filter((a) => a !== action));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const actions = [...selected, ...customActions];
    if (!name.trim()) {
      toast.error("Please enter a group name");
      return;
    }
    if (actions.length === 0) {
      toast.error("Select or add at least one action");
      return;
    }

    createGroup.mutate(
      { name: name.trim(), description: description.trim() || undefined, actions },
      {
        onSuccess: () => {
          toast.success(`Permission group "${name.trim()}" created`);
          reset();
          setOpen(false);
        },
        onError: (err) => {
          setSubmitError(err);
          toast.error(err instanceof ApiError ? err.message : "Failed to create group");
        },
      }
    );
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger render={<Button />}>
        <PlusIcon />
        New Group
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>New permission group</DialogTitle>
            <DialogDescription>
              Groups map to a module (e.g. &quot;product&quot;) and generate one permission per action, like
              product:create.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="group-name">Name</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. product"
              required
            />
            {fieldError(submitError, "name") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "name")}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="group-description">Description</Label>
            <Textarea
              id="group-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
            />
            {fieldError(submitError, "description") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "description")}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>Actions</Label>
            <div className="grid grid-cols-3 gap-2">
              {STANDARD_ACTIONS.map((action) => (
                <div key={action} className="flex items-center gap-2">
                  <Checkbox
                    id={`action-${action}`}
                    checked={selected.has(action)}
                    onCheckedChange={(checked) => toggleAction(action, checked === true)}
                  />
                  <Label htmlFor={`action-${action}`} className="text-sm font-normal">
                    {titleCase(action)}
                  </Label>
                </div>
              ))}
            </div>
            {fieldError(submitError, "actions") ? (
              <p className="text-sm text-destructive">{fieldError(submitError, "actions")}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="custom-action">Custom action</Label>
            <div className="flex gap-2">
              <Input
                id="custom-action"
                value={customAction}
                onChange={(e) => setCustomAction(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomAction();
                  }
                }}
                placeholder="e.g. publish"
              />
              <Button type="button" variant="outline" onClick={addCustomAction}>
                Add
              </Button>
            </div>
            {customActions.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {customActions.map((action) => (
                  <Badge key={action} variant="secondary" className="gap-1">
                    {titleCase(action)}
                    <button
                      type="button"
                      onClick={() => removeCustomAction(action)}
                      className="rounded-full hover:bg-muted-foreground/20"
                    >
                      <XIcon className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          <DialogFooter>
            <Button type="submit" disabled={createGroup.isPending}>
              {createGroup.isPending ? "Creating..." : "Create group"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
