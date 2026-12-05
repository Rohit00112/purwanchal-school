import slugify from "slugify";
export { getStartOfTodayUTC } from "@/lib/utils/events";

/**
 * Generates a unique slug using the provided existence predicate.
 */
export async function generateUniqueSlug(
  titleOrSlug: string,
  fallback: string,
  existsFn: (slug: string) => Promise<boolean>
): Promise<string> {
  const baseSlug = slugify(titleOrSlug, { lower: true, strict: true }) || fallback;
  let candidate = baseSlug;
  let counter = 1;

  while (await existsFn(candidate)) {
    candidate = `${baseSlug}-${counter}`;
    counter += 1;
  }

  return candidate;
}

/**
 * Infers whether an attached result file is a PDF or image from explicit type or URL extension.
 */
export function resolveFileType(
  url?: string | null,
  explicitType?: string | null
): "pdf" | "image" | null {
  if (!url || !url.trim()) return null;
  if (explicitType === "pdf" || explicitType === "image") return explicitType;
  const cleanUrl = url.split("?")[0].split("#")[0].toLowerCase();
  if (cleanUrl.endsWith(".pdf")) return "pdf";
  return "image";
}

export interface PaginationInput {
  page?: number | string | null;
  limit?: number | string | null;
  defaultLimit?: number;
  maxLimit?: number;
}

export function normalizePagination({
  page,
  limit,
  defaultLimit = 20,
  maxLimit = 100,
}: PaginationInput) {
  const parsedPage = Math.max(1, Number.parseInt(String(page || "1"), 10) || 1);
  const rawLimit = Number.parseInt(String(limit || defaultLimit), 10) || defaultLimit;
  const pageSize = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (parsedPage - 1) * pageSize;

  return { page: parsedPage, pageSize, skip, take: pageSize };
}
