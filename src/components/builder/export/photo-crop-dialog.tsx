"use client";

import { AlertCircle, ImagePlus, Trash2, Upload, X, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ProfilePhoto } from "@/features/cv/types/cv";
import {
  drawCroppedImageToCanvas,
  exportCroppedPhotoDataUrl,
  loadImageFromFile,
  validateUploadedPhoto,
} from "@/lib/privacy/photo-processor";
import { cn } from "@/lib/utils";

interface PhotoCropDialogProps {
  open: boolean;
  currentPhoto: ProfilePhoto | null;
  fullName: string;
  onSave: (photo: ProfilePhoto) => void;
  onRemove: () => void;
  onClose: () => void;
}

const PHOTO_SHAPES: readonly { id: ProfilePhoto["shape"]; label: string }[] = [
  { id: "circle", label: "Circle" },
  { id: "rounded", label: "Rounded" },
  { id: "square", label: "Square" },
] as const;

export function PhotoCropDialog({
  open,
  currentPhoto,
  fullName,
  onSave,
  onRemove,
  onClose,
}: PhotoCropDialogProps) {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [shape, setShape] = useState<ProfilePhoto["shape"]>(currentPhoto?.shape ?? "circle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open || !loadedImage || !canvasRef.current) return;
    drawCroppedImageToCanvas(canvasRef.current, loadedImage, { zoom, offsetX, offsetY }, 240);
  }, [open, loadedImage, zoom, offsetX, offsetY]);

  if (!open) return null;

  async function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setErrorMessage(null);
    const check = await validateUploadedPhoto(file);
    if (!check.ok) {
      setErrorMessage(check.error);
      return;
    }

    try {
      const img = await loadImageFromFile(file);
      setLoadedImage(img);
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(0);
    } catch {
      setErrorMessage("Could not decode the selected image. Try another JPEG, PNG, or WebP file.");
    }
  }

  function handleSavePhoto() {
    if (loadedImage) {
      const dataUrl = exportCroppedPhotoDataUrl(loadedImage, { zoom, offsetX, offsetY });
      onSave({
        dataUrl,
        shape,
        alt: fullName.trim() ? `Portrait of ${fullName.trim()}` : "Profile photo",
      });
      toast.success("Profile photo cropped locally and applied.");
      onClose();
      return;
    }

    if (currentPhoto) {
      onSave({ ...currentPhoto, shape });
      toast.success("Photo frame style updated.");
      onClose();
    }
  }

  function handleRemovePhoto() {
    setLoadedImage(null);
    onRemove();
    toast.success("Profile photo removed.");
    onClose();
  }

  const previewRadius =
    shape === "circle" ? "rounded-full" : shape === "rounded" ? "rounded-xl" : "rounded-none";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id={titleId} className="text-base font-semibold text-foreground">
            Profile Photo (Local Browser Processing)
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close photo dialog"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="space-y-4 p-5">
          {/* Hiring Market Notice */}
          <div className="flex items-start gap-2.5 rounded-lg border border-warning/30 bg-warning/10 p-3 text-xs leading-relaxed text-foreground">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
            <p>
              <strong>Regional hiring note:</strong> Profile photos are discouraged in several
              markets (including the US, UK, and Canada) to reduce bias. ATS-conscious templates
              work best without photos.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="hidden"
          />

          {/* Canvas Crop Preview */}
          <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface-muted/50 p-5">
            {loadedImage ? (
              <canvas
                ref={canvasRef}
                width={240}
                height={240}
                className={cn(
                  "h-40 w-40 border border-border-strong bg-white object-cover shadow-xs",
                  previewRadius
                )}
              />
            ) : currentPhoto ? (
              <div
                className={cn(
                  "h-40 w-40 overflow-hidden border border-border-strong bg-white shadow-xs",
                  previewRadius
                )}
                style={{
                  backgroundImage: `url("${currentPhoto.dataUrl}")`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }}
                role="img"
                aria-label={currentPhoto.alt}
              />
            ) : (
              <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full border border-dashed border-border-strong bg-surface text-center text-xs text-text-secondary">
                <ImagePlus className="mb-1.5 h-6 w-6 text-text-secondary" aria-hidden="true" />
                <span>No photo selected</span>
              </div>
            )}

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loadedImage || currentPhoto ? "Choose different photo" : "Select image (max 5 MB)"}</span>
            </Button>

            {errorMessage ? (
              <p role="alert" className="text-xs font-medium text-error">
                {errorMessage}
              </p>
            ) : (
              <p className="text-[11px] text-text-secondary">
                JPEG, PNG, or WebP · Cropped locally to 400×400px · EXIF metadata stripped
              </p>
            )}
          </div>

          {/* Crop Sliders (shown when a new image is loaded) */}
          {loadedImage ? (
            <div className="space-y-3 rounded-lg border border-border bg-background p-3.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-foreground">
                    <ZoomOut className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                    <span>Zoom</span>
                    <ZoomIn className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-text-secondary">{Math.round(zoom * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.6}
                  step={0.05}
                  value={zoom}
                  aria-label="Zoom image"
                  onChange={(event) => setZoom(Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="crop-offset-x" className="text-xs font-medium text-foreground">
                    Horizontal position
                  </label>
                  <input
                    id="crop-offset-x"
                    type="range"
                    min={-100}
                    max={100}
                    step={2}
                    value={offsetX}
                    onChange={(event) => setOffsetX(Number(event.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="crop-offset-y" className="text-xs font-medium text-foreground">
                    Vertical position
                  </label>
                  <input
                    id="crop-offset-y"
                    type="range"
                    min={-100}
                    max={100}
                    step={2}
                    value={offsetY}
                    onChange={(event) => setOffsetY(Number(event.target.value))}
                    className="w-full accent-primary"
                  />
                </div>
              </div>
            </div>
          ) : null}

          {/* Frame Shape Selector */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">Frame shape</span>
            <div className="grid grid-cols-3 gap-2">
              {PHOTO_SHAPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setShape(item.id)}
                  aria-pressed={shape === item.id}
                  className={cn(
                    "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                    shape === item.id
                      ? "border-primary bg-accent-soft text-accent-soft-foreground"
                      : "border-border bg-surface text-text-secondary hover:bg-surface-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-muted/40 px-5 py-3.5">
          <div>
            {currentPhoto ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-error hover:bg-error/10 hover:text-error"
                onClick={handleRemovePhoto}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Remove photo</span>
              </Button>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={!loadedImage && !currentPhoto}
              onClick={handleSavePhoto}
            >
              Save photo
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}