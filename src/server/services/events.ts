import { Prisma, PublicationStatus } from "@prisma/client";
import { db } from "@/lib/db";
import {
  EventInput,
  EventUpdateInput,
  eventSchema,
  eventUpdateSchema,
} from "@/lib/validation/schemas";
import { getStartOfTodayUTC, isEventRecent } from "@/lib/utils/events";
import { generateUniqueSlug, normalizePagination } from "./utils";

export { isEventRecent };

export type EventTimeFilter = "all" | "upcoming" | "recent";

export interface ListEventsFilters {
  type?: EventTimeFilter;
  status?: PublicationStatus | "ALL";
  category?: string;
  featured?: boolean;
  recentHighlight?: boolean;
  search?: string;
  page?: number | string | null;
  limit?: number | string | null;
}

export async function listEvents(filters: ListEventsFilters = {}) {
  const { page, pageSize, skip, take } = normalizePagination({
    page: filters.page,
    limit: filters.limit,
    defaultLimit: 20,
  });

  const startOfToday = getStartOfTodayUTC();
  const conditions: Prisma.EventWhereInput[] = [];

  if (filters.status && filters.status !== "ALL") {
    conditions.push({ status: filters.status });
  } else if (!filters.status) {
    conditions.push({ status: PublicationStatus.PUBLISHED });
  }

  if (filters.type === "upcoming") {
    conditions.push({ isCompleted: false });
    conditions.push({
      OR: [
        { endDate: { gte: startOfToday } },
        { AND: [{ endDate: null }, { startDate: { gte: startOfToday } }] },
      ],
    });
  } else if (filters.type === "recent") {
    conditions.push({
      OR: [
        { isCompleted: true },
        { endDate: { lt: startOfToday } },
        { AND: [{ endDate: null }, { startDate: { lt: startOfToday } }] },
      ],
    });
  }

  if (filters.category && filters.category !== "ALL") {
    conditions.push({ category: { equals: filters.category.trim(), mode: "insensitive" } });
  }

  if (filters.featured !== undefined) {
    conditions.push({ isFeatured: filters.featured });
  }

  if (filters.recentHighlight !== undefined) {
    conditions.push({ isRecentHighlight: filters.recentHighlight });
  }

  if (filters.search && filters.search.trim()) {
    const q = filters.search.trim();
    conditions.push({
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { content: { contains: q, mode: "insensitive" } },
        { recapSummary: { contains: q, mode: "insensitive" } },
        { highlights: { contains: q, mode: "insensitive" } },
        { location: { contains: q, mode: "insensitive" } },
      ],
    });
  }

  const where: Prisma.EventWhereInput = conditions.length > 0 ? { AND: conditions } : {};

  const orderBy: Prisma.EventOrderByWithRelationInput[] =
    filters.type === "upcoming"
      ? [{ startDate: "asc" }, { createdAt: "desc" }]
      : filters.type === "recent"
      ? [{ isRecentHighlight: "desc" }, { startDate: "desc" }, { createdAt: "desc" }]
      : [{ startDate: "desc" }, { createdAt: "desc" }];

  const [items, total] = await Promise.all([
    db.event.findMany({
      where,
      include: {
        photos: { orderBy: { sortOrder: "asc" } },
      },
      orderBy,
      skip,
      take,
    }),
    db.event.count({ where }),
  ]);

  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getEventByIdOrSlug(
  idOrSlug: string,
  options: { publishedOnly?: boolean } = {}
) {
  return db.event.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      ...(options.publishedOnly ? { status: PublicationStatus.PUBLISHED } : {}),
    },
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function createEventRecord(rawInput: EventInput, authorId?: string) {
  const parsed = eventSchema.parse(rawInput);

  const slug = await generateUniqueSlug(
    parsed.slug || parsed.title,
    "event",
    async (candidate) => Boolean(await db.event.findUnique({ where: { slug: candidate } }))
  );

  const photos = (parsed.photos || []).map((photo, index) => ({
    imageUrl: photo.imageUrl.trim(),
    caption: photo.caption?.trim() || null,
    sortOrder: photo.sortOrder ?? index,
  }));

  return db.event.create({
    data: {
      title: parsed.title.trim(),
      slug,
      category: parsed.category.trim() || "General",
      description: parsed.description?.trim() || null,
      content: parsed.content?.trim() || null,
      recapSummary: parsed.recapSummary?.trim() || null,
      highlights: parsed.highlights?.trim() || null,
      location: parsed.location?.trim() || null,
      startDate: new Date(parsed.startDate),
      endDate: parsed.endDate ? new Date(parsed.endDate) : null,
      imageUrl: parsed.imageUrl?.trim() || null,
      isCompleted: !!parsed.isCompleted,
      isRecentHighlight: !!parsed.isRecentHighlight,
      status: parsed.status,
      isFeatured: !!parsed.isFeatured,
      metaTitle: parsed.metaTitle?.trim() || null,
      metaDesc: parsed.metaDesc?.trim() || null,
      authorId: authorId || null,
      ...(photos.length > 0 ? { photos: { create: photos } } : {}),
    },
    include: {
      photos: { orderBy: { sortOrder: "asc" } },
    },
  });
}

export async function updateEventRecord(id: string, rawInput: EventUpdateInput) {
  const existing = await db.event.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Event not found.");
  }

  const parsed = eventUpdateSchema.parse(rawInput);
  const updateData: Prisma.EventUpdateInput = {};

  if (parsed.title !== undefined) updateData.title = parsed.title.trim();
  if (parsed.slug !== undefined && parsed.slug.trim()) {
    updateData.slug = await generateUniqueSlug(parsed.slug, "event", async (candidate) => {
      const hit = await db.event.findUnique({ where: { slug: candidate } });
      return Boolean(hit && hit.id !== id);
    });
  }
  if (parsed.category !== undefined) updateData.category = parsed.category.trim() || "General";
  if (parsed.description !== undefined) updateData.description = parsed.description?.trim() || null;
  if (parsed.content !== undefined) updateData.content = parsed.content?.trim() || null;
  if (parsed.recapSummary !== undefined) updateData.recapSummary = parsed.recapSummary?.trim() || null;
  if (parsed.highlights !== undefined) updateData.highlights = parsed.highlights?.trim() || null;
  if (parsed.location !== undefined) updateData.location = parsed.location?.trim() || null;
  if (parsed.startDate !== undefined) updateData.startDate = new Date(parsed.startDate);
  if (parsed.endDate !== undefined) {
    updateData.endDate = parsed.endDate ? new Date(parsed.endDate) : null;
  }
  if (parsed.imageUrl !== undefined) updateData.imageUrl = parsed.imageUrl?.trim() || null;
  if (parsed.isCompleted !== undefined) updateData.isCompleted = !!parsed.isCompleted;
  if (parsed.isRecentHighlight !== undefined) {
    updateData.isRecentHighlight = !!parsed.isRecentHighlight;
  }
  if (parsed.status !== undefined) updateData.status = parsed.status;
  if (parsed.isFeatured !== undefined) updateData.isFeatured = !!parsed.isFeatured;
  if (parsed.metaTitle !== undefined) updateData.metaTitle = parsed.metaTitle?.trim() || null;
  if (parsed.metaDesc !== undefined) updateData.metaDesc = parsed.metaDesc?.trim() || null;

  return db.$transaction(async (tx) => {
    if (parsed.photos !== undefined) {
      await tx.eventPhoto.deleteMany({ where: { eventId: id } });
      if (parsed.photos.length > 0) {
        await tx.eventPhoto.createMany({
          data: parsed.photos.map((photo, index) => ({
            eventId: id,
            imageUrl: photo.imageUrl.trim(),
            caption: photo.caption?.trim() || null,
            sortOrder: photo.sortOrder ?? index,
          })),
        });
      }
    }

    return tx.event.update({
      where: { id },
      data: updateData,
      include: {
        photos: { orderBy: { sortOrder: "asc" } },
      },
    });
  });
}

export async function deleteEventRecord(id: string) {
  const existing = await db.event.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Event not found.");
  }

  await db.event.delete({ where: { id } });
  return existing;
}
