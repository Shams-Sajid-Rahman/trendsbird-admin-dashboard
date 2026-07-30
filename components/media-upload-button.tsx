"use client";

import { useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useUploadMedia } from "@/lib/api/media";
import { ApiError } from "@/lib/api-client";

const ACCEPTED_TYPES = "image/jpeg,image/png,image/webp,image/gif";

export function MediaUploadButton() {
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadMedia = useUploadMedia();

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setProgress(0);
    uploadMedia.mutate(
      { files, onProgress: setProgress },
      {
        onSuccess: (result) => {
          toast.success(`Uploaded ${result.data.length} file${result.data.length === 1 ? "" : "s"}`);
          setProgress(null);
        },
        onError: (err) => {
          toast.error(err instanceof ApiError ? err.message : "Upload failed");
          setProgress(null);
        },
      }
    );
  };

  return (
    <div className="flex items-center gap-3">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES}
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <Button type="button" onClick={() => inputRef.current?.click()} disabled={progress !== null}>
        <UploadIcon />
        Upload
      </Button>
      {progress !== null ? (
        <div className="flex w-40 items-center gap-2">
          <Progress value={progress} className="flex-1" />
          <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
        </div>
      ) : null}
    </div>
  );
}
