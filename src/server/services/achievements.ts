import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import {
  AchievementInput,
  AchievementUpdateInput,
  achievementSchema,
  achievementUpdateSchema,
} from "@/lib/validation/schemas";

export interface ListAchievementsFilters {
  category?: string;
  publishedOnly?: boolean;
}

export async function listAchievements(filters: ListAchievementsFilters = {}) {
  const conditions: Prisma.AchievementWhereInput[] = [];

  if (filters.publishedOnly) {
    conditions.push({ isPublished: true });
  }

  if (filters.category && filters.category !== "ALL") {
    conditions.push({
      category: { equals: filters.category.trim(), mode: "insensitive" },
    });
  }

  const where: Prisma.AchievementWhereInput = conditions.length > 0 ? { AND: conditions } : {};

  return db.achievement.findMany({
    where,
    orderBy: [{ sortOrder: "asc" }, { year: "desc" }, { createdAt: "desc" }],
  });
}

export async function getAchievementById(id: string) {
  return db.achievement.findUnique({ where: { id } });
}

export async function createAchievementRecord(rawInput: AchievementInput) {
  const parsed = achievementSchema.parse(rawInput);

  return db.achievement.create({
    data: {
      title: parsed.title.trim(),
      description: parsed.description?.trim() || null,
      category: parsed.category?.trim() || "Academic",
      year: parsed.year ?? null,
      imageUrl: parsed.imageUrl?.trim() || null,
      isPublished: parsed.isPublished,
      sortOrder: parsed.sortOrder,
    },
  });
}

export async function updateAchievementRecord(id: string, rawInput: AchievementUpdateInput) {
  const existing = await db.achievement.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Achievement not found.");
  }

  const parsed = achievementUpdateSchema.parse(rawInput);

  return db.achievement.update({
    where: { id },
    data: {
      ...(parsed.title !== undefined ? { title: parsed.title.trim() } : {}),
      ...(parsed.description !== undefined
        ? { description: parsed.description?.trim() || null }
        : {}),
      ...(parsed.category !== undefined ? { category: parsed.category?.trim() || null } : {}),
      ...(parsed.year !== undefined ? { year: parsed.year ?? null } : {}),
      ...(parsed.imageUrl !== undefined ? { imageUrl: parsed.imageUrl?.trim() || null } : {}),
      ...(parsed.isPublished !== undefined ? { isPublished: parsed.isPublished } : {}),
      ...(parsed.sortOrder !== undefined ? { sortOrder: parsed.sortOrder } : {}),
    },
  });
}

export async function deleteAchievementRecord(id: string) {
  const existing = await db.achievement.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Achievement not found.");
  }

  return db.achievement.delete({ where: { id } });
}
