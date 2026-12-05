"use client";

import * as React from "react";
import Image from "next/image";
import {
  UploadCloud,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
  Link as LinkIcon,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface UploadedFileValue {
  url: string;
  fileType: "pdf" | "image" | null;
  fileName: string;
}

interface FileUploadProps {
  value?: string;
  fileType?: "pdf" | "image" | null;
  fileName?: string;
  onChange: (file: UploadedFileValue) => void;
  label?: string;
  description?: string;
  required?: boolean;
  className?: string;
}

function inferTypeFromUrl(url: string): "pdf" | "image" | null {
  if (!url.trim()) return null;
  const clean = url.split("?")[0].split("#")[0].toLowerCase();
  return clean.endsWith(".pdf") ? "pdf" : "image";
}

export function FileUpload({
  value = "",
  fileType = null,
  fileName = "",
  onChange,
  label = "Upload Result Sheet (PDF or Image)",
  description = "Upload a PDF document (up to 15MB) or JPG/PNG/WebP image (up to 8MB).",
  required = false,
  className,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);
  const [showUrlInput, setShowUrlInput] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const detectedType = value ? fileType || inferTypeFromUrl(value) : null;

  const handleFileUpload = async (file: File) => {
    const mime = (file.type || "").toLowerCase();
    const isPdf = mime === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const validImages = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
      "image/avif",
    ];

    if (!isPdf && !validImages.includes(mime)) {
      setErrorMessage("Please select a valid PDF document or image (JPG, PNG, WebP, GIF).");
      return;
    }

    const maxBytes = isPdf ? 15 * 1024 * 1024 : 8 * 1024 * 1024;
    if (file.size > maxBytes) {
      setErrorMessage(
        isPdf ? "PDF file size exceeds the 15MB limit." : "Image size exceeds the 8MB limit."
      );
      return;
    }

    setErrorMessage(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("kind", "document");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload file.");
      }

      onChange({
        url: data.url,
        fileType: data.fileType || (isPdf ? "pdf" : "image"),
        fileName: data.originalName || file.name,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to upload file.";
      setErrorMessage(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    if (e.target) e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleRemove = () => {
    onChange({ url: "", fileType: null, fileName: "" });
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between gap-2">
        <label className="font-bold text-slate-700 block text-xs">
          {label} {required && <span className="text-red-500">*</span>}
        </label>

        <button
          type="button"
          onClick={() => setShowUrlInput(!showUrlInput)}
          className="text-[11px] font-semibold text-brand-700 hover:underline inline-flex items-center gap-1"
        >
          <LinkIcon className="size-3" aria-hidden="true" />
          <span>{showUrlInput ? "Use File Upload" : "Paste external URL"}</span>
        </button>
      </div>

      {showUrlInput ? (
        <div className="space-y-2">
          <input
            type="text"
            placeholder="https://... or /uploads/result-sheet.pdf"
            value={value}
            onChange={(e) => {
              const nextUrl = e.target.value;
              onChange({
                url: nextUrl,
                fileType: inferTypeFromUrl(nextUrl),
                fileName: nextUrl.split("/").pop() || "",
              });
            }}
            className="w-full rounded-lg border border-line p-2.5 text-xs text-ink placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-brand-700 font-mono"
          />
          <p className="text-[11px] text-slate-500">{description}</p>
        </div>
      ) : value ? (
        <div className="relative rounded-xl border border-line bg-slate-50 p-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp,image/gif,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />
          <div className="flex flex-col sm:flex-row items-center gap-4">
            {detectedType === "pdf" ? (
              <div className="flex h-24 w-full sm:w-44 shrink-0 flex-col items-center justify-center rounded-lg border border-brand-200 bg-brand-50 text-brand-700 p-3">
                <FileText className="size-7" aria-hidden="true" />
                <span className="mt-1 text-[11px] font-bold uppercase tracking-wider">
                  PDF Document
                </span>
              </div>
            ) : (
              <div className="relative aspect-video w-full sm:w-44 shrink-0 rounded-lg overflow-hidden bg-slate-200 border border-slate-300">
                <Image
                  src={value}
                  alt={fileName || "Uploaded attachment preview"}
                  fill
                  sizes="(max-width: 640px) 100vw, 176px"
                  className="object-cover"
                  unoptimized={value.startsWith("http")}
                />
              </div>
            )}

            <div className="flex-1 min-w-0 w-full space-y-2">
              <div className="flex items-center gap-1.5 text-emerald-700 font-bold text-xs">
                <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {detectedType === "pdf" ? "PDF Attachment Ready" : "Image Attachment Ready"}
                </span>
              </div>

              <p className="font-mono text-[11px] text-slate-600 truncate bg-white px-2 py-1 rounded border border-line">
                {fileName || value}
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={value}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 hover:bg-brand-50 transition-colors inline-flex items-center gap-1"
                >
                  <ExternalLink className="size-3" aria-hidden="true" />
                  <span>Open File</span>
                </a>

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100 transition-colors inline-flex items-center gap-1"
                >
                  <RefreshCw className="size-3" aria-hidden="true" />
                  <span>Replace</span>
                </button>

                <button
                  type="button"
                  onClick={handleRemove}
                  className="rounded border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 transition-colors inline-flex items-center gap-1"
                >
                  <X className="size-3" aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setIsDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => !isUploading && fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !isUploading) {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          className={cn(
            "group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 text-center cursor-pointer transition-all",
            isDragging
              ? "border-brand-700 bg-brand-50/50"
              : "border-slate-300 hover:border-brand-500 bg-slate-50/60 hover:bg-slate-50"
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/png,image/jpeg,image/webp,image/gif,image/avif"
            onChange={handleFileChange}
            className="hidden"
          />

          {isUploading ? (
            <div className="flex flex-col items-center gap-2 py-2">
              <Loader2 className="size-7 text-brand-700 animate-spin" aria-hidden="true" />
              <p className="text-xs font-bold text-ink">Uploading Attachment...</p>
              <p className="text-[11px] text-slate-500">Validating and storing file</p>
            </div>
          ) : (
            <>
              <div className="flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 group-hover:scale-105 transition-transform mb-2">
                <UploadCloud className="size-5" aria-hidden="true" />
              </div>
              <p className="text-xs font-bold text-ink">
                Click to upload <span className="font-normal text-slate-500">or drag and drop</span>
              </p>
              <p className="mt-1 text-[11px] text-slate-500 max-w-xs">{description}</p>
            </>
          )}
        </div>
      )}

      {errorMessage && (
        <div role="alert" className="flex items-center gap-1.5 text-red-600 text-[11px] font-medium mt-1.5">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}
    </div>
  );
}
