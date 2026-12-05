import { Prisma, PublicationStatus } from "@prisma/client";
import { db } from "@/lib/db";
import {
  ExamResultInput,
  ExamResultUpdateInput,
  examResultSchema,
  examResultUpdateSchema,
} from "@/lib/validation/schemas";
import { generateUniqueSlug, normalizePagination, resolveFileType } from "./utils";

export interface ListExamResultsFilters {
  status?: PublicationStatus | "ALL";
  academicYear?: string;
  gradeLevel?: string;
  examType?: string;
  featured?: boolean;
  search?: string;
  page?: number | string | null;
  limit?: number | string | null;
}

export async function listExamResults(filters: ListExamResultsFilters = {}) {
  const { page, pageSize, skip, take } = normalizePagination({
    page: filters.page,
    limit: filters.limit,
    defaultLimit: 20,
  });

  const where: Prisma.ExamResultWhereInput = {};

  if (filters.status && filters.status !== "ALL") {
    where.status = filters.status;
  } else if (!filters.status) {
    where.status = PublicationStatus.PUBLISHED;
  }

  if (filters.academicYear) {
    where.academicYear = filters.academicYear.trim();
  }
  if (filters.gradeLevel) {
    where.gradeLevel = { contains: filters.gradeLevel.trim(), mode: "insensitive" };
  }
  if (filters.examType) {
    where.examType = { contains: filters.examType.trim(), mode: "insensitive" };
  }
  if (filters.featured !== undefined) {
    where.isFeatured = filters.featured;
  }
  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { gradeLevel: { contains: q, mode: "insensitive" } },
      { academicYear: { contains: q, mode: "insensitive" } },
      { examType: { contains: q, mode: "insensitive" } },
      { stream: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
    ];
  }

  const [items, total] = await Promise.all([
    db.examResult.findMany({
      where,
      orderBy: [{ publishedDate: "desc" }, { createdAt: "desc" }],
      skip,
      take,
    }),
    db.examResult.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getExamResultByIdOrSlug(
  idOrSlug: string,
  options: { publishedOnly?: boolean } = {}
) {
  const record = await db.examResult.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      ...(options.publishedOnly ? { status: PublicationStatus.PUBLISHED } : {}),
    },
  });

  return record;
}

export async function createExamResultRecord(rawInput: ExamResultInput, authorId?: string) {
  const parsed = examResultSchema.parse(rawInput);

  const slug = await generateUniqueSlug(
    parsed.slug || parsed.title,
    "result",
    async (candidate) => Boolean(await db.examResult.findUnique({ where: { slug: candidate } }))
  );

  const fileUrl = parsed.resultFileUrl?.trim() || null;
  const fileType = resolveFileType(fileUrl, parsed.resultFileType);

  return db.examResult.create({
    data: {
      title: parsed.title.trim(),
      slug,
      examType: parsed.examType.trim(),
      academicYear: parsed.academicYear.trim(),
      gradeLevel: parsed.gradeLevel.trim(),
      stream: parsed.stream?.trim() || null,
      summary: parsed.summary?.trim() || null,
      resultFileUrl: fileUrl,
      resultFileType: fileType,
      resultFileName: parsed.resultFileName?.trim() || null,
      publishedDate: new Date(parsed.publishedDate),
      publishedAt: parsed.status === PublicationStatus.PUBLISHED ? new Date() : null,
      status: parsed.status,
      isFeatured: !!parsed.isFeatured,
      authorId: authorId || null,
    },
  });
}

export async function updateExamResultRecord(id: string, rawInput: ExamResultUpdateInput) {
  const existing = await db.examResult.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Exam result not found.");
  }

  const parsed = examResultUpdateSchema.parse(rawInput);
  const updateData: Prisma.ExamResultUpdateInput = {};

  if (parsed.title !== undefined) updateData.title = parsed.title.trim();
  if (parsed.slug !== undefined && parsed.slug.trim()) {
    const requestedSlug = await generateUniqueSlug(
      parsed.slug,
      "result",
      async (candidate) => {
        const hit = await db.examResult.findUnique({ where: { slug: candidate } });
        return Boolean(hit && hit.id !== id);
      }
    );
    updateData.slug = requestedSlug;
  }
  if (parsed.examType !== undefined) updateData.examType = parsed.examType.trim();
  if (parsed.academicYear !== undefined) updateData.academicYear = parsed.academicYear.trim();
  if (parsed.gradeLevel !== undefined) updateData.gradeLevel = parsed.gradeLevel.trim();
  if (parsed.stream !== undefined) updateData.stream = parsed.stream?.trim() || null;
  if (parsed.summary !== undefined) updateData.summary = parsed.summary?.trim() || null;
  if (parsed.resultFileUrl !== undefined) {
    const fileUrl = parsed.resultFileUrl?.trim() || null;
    updateData.resultFileUrl = fileUrl;
    updateData.resultFileType = resolveFileType(fileUrl, parsed.resultFileType);
    if (!fileUrl) {
      updateData.resultFileName = null;
    }
  } else if (parsed.resultFileType !== undefined) {
    updateData.resultFileType = resolveFileType(existing.resultFileUrl, parsed.resultFileType);
  }
  if (parsed.resultFileName !== undefined) {
    updateData.resultFileName = parsed.resultFileName?.trim() || null;
  }
  if (parsed.publishedDate !== undefined) {
    updateData.publishedDate = new Date(parsed.publishedDate);
  }
  if (parsed.isFeatured !== undefined) {
    updateData.isFeatured = !!parsed.isFeatured;
  }
  if (parsed.status !== undefined) {
    updateData.status = parsed.status;
    if (parsed.status === PublicationStatus.PUBLISHED && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }
  }

  return db.examResult.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteExamResultRecord(id: string) {
  const existing = await db.examResult.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Exam result not found.");
  }

  await db.examResult.delete({ where: { id } });
  return existing;
}
