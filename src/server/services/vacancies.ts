import { EmploymentType, Prisma, VacancyStatus } from "@prisma/client";
import { db } from "@/lib/db";
import {
  VacancyInput,
  VacancyUpdateInput,
  vacancySchema,
  vacancyUpdateSchema,
} from "@/lib/validation/schemas";
import { generateUniqueSlug, getStartOfTodayUTC, normalizePagination } from "./utils";

export interface ListVacanciesFilters {
  status?: VacancyStatus | "ALL";
  department?: string;
  employmentType?: EmploymentType;
  featured?: boolean;
  activeOnly?: boolean;
  search?: string;
  page?: number | string | null;
  limit?: number | string | null;
}

export async function listVacancies(filters: ListVacanciesFilters = {}) {
  const { page, pageSize, skip, take } = normalizePagination({
    page: filters.page,
    limit: filters.limit,
    defaultLimit: 20,
  });

  const conditions: Prisma.VacancyWhereInput[] = [];

  if (filters.status && filters.status !== "ALL") {
    conditions.push({ status: filters.status });
  } else if (!filters.status) {
    conditions.push({ status: VacancyStatus.OPEN });
  }

  if (filters.activeOnly) {
    const startOfToday = getStartOfTodayUTC();
    conditions.push({
      OR: [{ deadline: null }, { deadline: { gte: startOfToday } }],
    });
  }

  if (filters.department) {
    conditions.push({ department: { contains: filters.department.trim(), mode: "insensitive" } });
  }

  if (filters.employmentType) {
    conditions.push({ employmentType: filters.employmentType });
  }

  if (filters.featured !== undefined) {
    conditions.push({ isFeatured: filters.featured });
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    conditions.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { department: { contains: q, mode: "insensitive" } },
        { qualification: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  const where: Prisma.VacancyWhereInput = conditions.length > 0 ? { AND: conditions } : {};

  const [items, total] = await Promise.all([
    db.vacancy.findMany({
      where,
      orderBy: [{ isFeatured: "desc" }, { publishedDate: "desc" }, { createdAt: "desc" }],
      skip,
      take,
    }),
    db.vacancy.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getVacancyByIdOrSlug(
  idOrSlug: string,
  options: { openOnly?: boolean } = {}
) {
  return db.vacancy.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      ...(options.openOnly ? { status: VacancyStatus.OPEN } : {}),
    },
  });
}

export async function createVacancyRecord(rawInput: VacancyInput, authorId?: string) {
  const parsed = vacancySchema.parse(rawInput);

  const slug = await generateUniqueSlug(
    parsed.slug || parsed.title,
    "vacancy",
    async (candidate) => Boolean(await db.vacancy.findUnique({ where: { slug: candidate } }))
  );

  return db.vacancy.create({
    data: {
      title: parsed.title.trim(),
      slug,
      department: parsed.department.trim(),
      employmentType: parsed.employmentType,
      openings: parsed.openings,
      qualification: parsed.qualification.trim(),
      experience: parsed.experience?.trim() || null,
      salaryRange: parsed.salaryRange?.trim() || null,
      description: parsed.description.trim(),
      applicationInstructions: parsed.applicationInstructions?.trim() || null,
      contactEmail: parsed.contactEmail?.trim() || null,
      contactPhone: parsed.contactPhone?.trim() || null,
      attachmentUrl: parsed.attachmentUrl?.trim() || null,
      publishedDate: parsed.publishedDate ? new Date(parsed.publishedDate) : new Date(),
      deadline: parsed.deadline ? new Date(parsed.deadline) : null,
      status: parsed.status,
      isFeatured: !!parsed.isFeatured,
      authorId: authorId || null,
    },
  });
}

export async function updateVacancyRecord(id: string, rawInput: VacancyUpdateInput) {
  const existing = await db.vacancy.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Vacancy not found.");
  }

  const parsed = vacancyUpdateSchema.parse(rawInput);
  const updateData: Prisma.VacancyUpdateInput = {};

  if (parsed.title !== undefined) updateData.title = parsed.title.trim();
  if (parsed.slug !== undefined && parsed.slug.trim()) {
    updateData.slug = await generateUniqueSlug(parsed.slug, "vacancy", async (candidate) => {
      const hit = await db.vacancy.findUnique({ where: { slug: candidate } });
      return Boolean(hit && hit.id !== id);
    });
  }
  if (parsed.department !== undefined) updateData.department = parsed.department.trim();
  if (parsed.employmentType !== undefined) updateData.employmentType = parsed.employmentType;
  if (parsed.openings !== undefined) updateData.openings = parsed.openings;
  if (parsed.qualification !== undefined) updateData.qualification = parsed.qualification.trim();
  if (parsed.experience !== undefined) updateData.experience = parsed.experience?.trim() || null;
  if (parsed.salaryRange !== undefined) updateData.salaryRange = parsed.salaryRange?.trim() || null;
  if (parsed.description !== undefined) updateData.description = parsed.description.trim();
  if (parsed.applicationInstructions !== undefined) {
    updateData.applicationInstructions = parsed.applicationInstructions?.trim() || null;
  }
  if (parsed.contactEmail !== undefined) updateData.contactEmail = parsed.contactEmail?.trim() || null;
  if (parsed.contactPhone !== undefined) updateData.contactPhone = parsed.contactPhone?.trim() || null;
  if (parsed.attachmentUrl !== undefined) updateData.attachmentUrl = parsed.attachmentUrl?.trim() || null;
  if (parsed.publishedDate !== undefined) {
    updateData.publishedDate = parsed.publishedDate ? new Date(parsed.publishedDate) : new Date();
  }
  if (parsed.deadline !== undefined) {
    updateData.deadline = parsed.deadline ? new Date(parsed.deadline) : null;
  }
  if (parsed.status !== undefined) updateData.status = parsed.status;
  if (parsed.isFeatured !== undefined) updateData.isFeatured = !!parsed.isFeatured;

  return db.vacancy.update({
    where: { id },
    data: updateData,
  });
}

export async function deleteVacancyRecord(id: string) {
  const existing = await db.vacancy.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Vacancy not found.");
  }

  await db.vacancy.delete({ where: { id } });
  return existing;
}
