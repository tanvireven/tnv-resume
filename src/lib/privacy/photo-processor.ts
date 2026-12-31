export const MAX_PHOTO_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB raw upload cap
export const OUTPUT_PHOTO_SIZE_PX = 400;

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export type PhotoValidationResult =
  | { ok: true; mimeType: "image/jpeg" | "image/png" | "image/webp" }
  | { ok: false; error: string };

function detectImageSignature(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length < 12) return null;

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

export async function validateUploadedPhoto(file: File): Promise<PhotoValidationResult> {
  if (file.size === 0) {
    return { ok: false, error: "The selected image file is empty." };
  }

  if (file.size > MAX_PHOTO_UPLOAD_BYTES) {
    return { ok: false, error: "Image must be 5 MB or smaller." };
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, error: "Please upload a JPEG, PNG, or WebP image." };
  }

  try {
    const headerBuffer = await file.slice(0, 16).arrayBuffer();
    const detected = detectImageSignature(new Uint8Array(headerBuffer));
    if (!detected) {
      return {
        ok: false,
        error: "File content does not match a valid JPEG, PNG, or WebP image.",
      };
    }
    return { ok: true, mimeType: detected };
  } catch {
    return { ok: false, error: "Could not inspect the selected image file." };
  }
}

export interface CropTransform {
  zoom: number; // 1.0 to 3.0
  offsetX: number; // -100 to 100 (% of available slack)
  offsetY: number; // -100 to 100 (% of available slack)
}

/**
 * Draws a cropped, square-framed portrait onto a target canvas.
 * Re-encoding through canvas also strips EXIF metadata (camera/GPS) automatically.
 */
export function drawCroppedImageToCanvas(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  transform: CropTransform,
  outputSize = OUTPUT_PHOTO_SIZE_PX
): void {
  canvas.width = outputSize;
  canvas.height = outputSize;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, outputSize, outputSize);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, outputSize, outputSize);

  const naturalWidth = image.naturalWidth || 1;
  const naturalHeight = image.naturalHeight || 1;
  const baseScale = Math.max(outputSize / naturalWidth, outputSize / naturalHeight);
  const scale = baseScale * Math.max(1, Math.min(3, transform.zoom));

  const drawWidth = naturalWidth * scale;
  const drawHeight = naturalHeight * scale;

  const maxShiftX = Math.max(0, (drawWidth - outputSize) / 2);
  const maxShiftY = Math.max(0, (drawHeight - outputSize) / 2);

  const dx = (outputSize - drawWidth) / 2 + (transform.offsetX / 100) * maxShiftX;
  const dy = (outputSize - drawHeight) / 2 + (transform.offsetY / 100) * maxShiftY;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, dx, dy, drawWidth, drawHeight);
}

export function exportCroppedPhotoDataUrl(
  image: HTMLImageElement,
  transform: CropTransform
): string {
  const offscreen = window.document.createElement("canvas");
  drawCroppedImageToCanvas(offscreen, image, transform, OUTPUT_PHOTO_SIZE_PX);
  return offscreen.toDataURL("image/jpeg", 0.88);
}

export function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not decode the selected image."));
    };
    img.src = objectUrl;
  });
}