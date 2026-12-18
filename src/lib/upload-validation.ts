export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;

export const ALLOWED_PRODUCT_EXTENSIONS = [
  ".zip",
  ".pdf",
  ".fig",
  ".sketch",
  ".psd",
  ".ai",
  ".svg",
  ".pptx",
  ".docx",
  ".epub",
  ".json",
  ".gz",
] as const;

export const ALLOWED_PRODUCT_ACCEPT = ALLOWED_PRODUCT_EXTENSIONS.join(",");

export function formatUploadFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function getFileExtension(fileName: string): string {
  const lastDot = fileName.lastIndexOf(".");
  if (lastDot <= 0) {
    return "";
  }
  return fileName.slice(lastDot).toLowerCase();
}

export function validateDigitalAssetFile(
  file: { name: string; size: number } | null | undefined,
  options: { required?: boolean } = {}
): string | null {
  if (!file) {
    return options.required
      ? "Please select a private digital product file to upload."
      : null;
  }

  const ext = getFileExtension(file.name);
  if (!(ALLOWED_PRODUCT_EXTENSIONS as readonly string[]).includes(ext)) {
    return `Unsupported file type (${ext || "unknown"}). Allowed: ${ALLOWED_PRODUCT_EXTENSIONS.join(", ")}`;
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return "Selected digital product file is empty.";
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return `"${file.name}" is ${formatUploadFileSize(file.size)}, which exceeds the ${MAX_UPLOAD_MB} MB maximum upload size.`;
  }

  return null;
}
