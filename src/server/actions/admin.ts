"use server";

import { revalidatePath } from "next/cache";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  EmploymentType,
  InquiryStatus,
  MessageStatus,
  Prisma,
  PublicationStatus,
  VacancyStatus,
} from "@prisma/client";
import slugify from "slugify";
import {
  createEventRecord,
  deleteEventRecord,
  updateEventRecord,
} from "@/server/services/events";
import {
  createExamResultRecord,
  deleteExamResultRecord,
  updateExamResultRecord,
} from "@/server/services/results";
import {
  createVacancyRecord,
  deleteVacancyRecord,
  updateVacancyRecord,
} from "@/server/services/vacancies";
import {
  createAchievementRecord,
  deleteAchievementRecord,
  updateAchievementRecord,
} from "@/server/services/achievements";

// ─── Authentication Guard ───────────────────────────────────────────────────

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized: Please sign in to the administrative portal.");
  }
  return session.user;
}

export async function signOutAdmin() {
  await signOut({ redirectTo: "/admin/login" });
}

// ─── Admission Inquiries Actions ────────────────────────────────────────────

export async function updateInquiryStatus(
  id: string,
  status: InquiryStatus,
  adminNotes?: string
) {
  await requireAdmin();

  const data: { status: InquiryStatus; adminNotes?: string; reviewedAt?: Date } = {
    status,
  };
  if (adminNotes !== undefined) {
    data.adminNotes = adminNotes;
  }
  if (status !== InquiryStatus.NEW) {
    data.reviewedAt = new Date();
  }

  const updated = await db.admissionInquiry.update({
    where: { id },
    data,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return { success: true, inquiry: updated };
}

export async function deleteInquiry(id: string) {
  await requireAdmin();

  await db.admissionInquiry.delete({
    where: { id },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/inquiries");
  return { success: true };
}

// ─── Contact Messages Actions ───────────────────────────────────────────────

export async function updateContactStatus(
  id: string,
  status: MessageStatus,
  adminNote?: string
) {
  await requireAdmin();

  const data: { status: MessageStatus; adminNote?: string; repliedAt?: Date } = {
    status,
  };
  if (adminNote !== undefined) {
    data.adminNote = adminNote;
  }
  if (status === MessageStatus.REPLIED) {
    data.repliedAt = new Date();
  }

  const updated = await db.contactMessage.update({
    where: { id },
    data,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/contacts");
  return { success: true, message: updated };
}

export async function deleteContactMessage(id: string) {
  await requireAdmin();

  await db.contactMessage.delete({
    where: { id },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/contacts");
  return { success: true };
}

// ─── News & Notices Actions ─────────────────────────────────────────────────

export interface NewsFormData {
  title: string;
  categoryId?: string;
  excerpt?: string;
  content: string;
  imageUrl?: string;
  status: PublicationStatus;
  isFeatured?: boolean;
}

export async function createNewsArticle(data: NewsFormData) {
  const user = await requireAdmin();

  const baseSlug = slugify(data.title, { lower: true, strict: true }) || "notice";
  let slug = baseSlug;
  let counter = 1;

  while (await db.newsArticle.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  const created = await db.newsArticle.create({
    data: {
      title: data.title.trim(),
      slug,
      excerpt: data.excerpt?.trim() || null,
      content: data.content.trim(),
      imageUrl: data.imageUrl?.trim() || null,
      categoryId: data.categoryId || null,
      authorId: user.id,
      status: data.status,
      isFeatured: !!data.isFeatured,
      publishedAt: data.status === PublicationStatus.PUBLISHED ? new Date() : null,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  return { success: true, article: created };
}

export async function updateNewsArticle(id: string, data: Partial<NewsFormData>) {
  await requireAdmin();

  const existing = await db.newsArticle.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("News article not found.");
  }

  const updateData: Prisma.NewsArticleUpdateInput = {};
  if (data.title !== undefined) updateData.title = data.title.trim();
  if (data.excerpt !== undefined) updateData.excerpt = data.excerpt?.trim() || null;
  if (data.content !== undefined) updateData.content = data.content.trim();
  if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl?.trim() || null;
  if (data.categoryId !== undefined) {
    updateData.category = data.categoryId
      ? { connect: { id: data.categoryId } }
      : { disconnect: true };
  }
  if (data.isFeatured !== undefined) updateData.isFeatured = !!data.isFeatured;
  if (data.status !== undefined) {
    updateData.status = data.status;
    if (data.status === PublicationStatus.PUBLISHED && !existing.publishedAt) {
      updateData.publishedAt = new Date();
    }
  }

  const updated = await db.newsArticle.update({
    where: { id },
    data: updateData,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/news");
  revalidatePath(`/news/${existing.slug}`);
  revalidatePath("/news");
  revalidatePath("/");
  return { success: true, article: updated };
}

export async function deleteNewsArticle(id: string) {
  await requireAdmin();

  await db.newsArticle.delete({
    where: { id },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/news");
  revalidatePath("/news");
  revalidatePath("/");
  return { success: true };
}

// ─── Events & Calendar Actions ──────────────────────────────────────────────

export interface EventPhotoFormData {
  imageUrl: string;
  caption?: string;
  sortOrder?: number;
}

export interface EventFormData {
  title: string;
  category?: string;
  description?: string;
  content?: string;
  recapSummary?: string;
  highlights?: string;
  location?: string;
  startDate: string; // ISO date string
  endDate?: string;
  imageUrl?: string;
  isCompleted?: boolean;
  isRecentHighlight?: boolean;
  status: PublicationStatus;
  isFeatured?: boolean;
  photos?: EventPhotoFormData[];
}

export async function createEvent(data: EventFormData) {
  const user = await requireAdmin();

  const created = await createEventRecord(
    {
      title: data.title,
      category: data.category || "General",
      description: data.description,
      content: data.content,
      recapSummary: data.recapSummary,
      highlights: data.highlights,
      location: data.location,
      startDate: data.startDate,
      endDate: data.endDate,
      imageUrl: data.imageUrl,
      isCompleted: !!data.isCompleted,
      isRecentHighlight: !!data.isRecentHighlight,
      status: data.status,
      isFeatured: !!data.isFeatured,
      photos: data.photos?.map((photo, index) => ({
        imageUrl: photo.imageUrl,
        caption: photo.caption || "",
        sortOrder: photo.sortOrder ?? index,
      })),
    },
    user.id
  );

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath("/events");
  revalidatePath("/");
  return { success: true, event: created };
}

export async function updateEvent(id: string, data: Partial<EventFormData>) {
  await requireAdmin();

  const existing = await db.event.findUnique({ where: { id } });
  if (!existing) {
    throw new Error("Event not found.");
  }

  const updated = await updateEventRecord(id, {
    ...(data.title !== undefined ? { title: data.title } : {}),
    ...(data.category !== undefined ? { category: data.category } : {}),
    ...(data.description !== undefined ? { description: data.description } : {}),
    ...(data.content !== undefined ? { content: data.content } : {}),
    ...(data.recapSummary !== undefined ? { recapSummary: data.recapSummary } : {}),
    ...(data.highlights !== undefined ? { highlights: data.highlights } : {}),
    ...(data.location !== undefined ? { location: data.location } : {}),
    ...(data.startDate !== undefined ? { startDate: data.startDate } : {}),
    ...(data.endDate !== undefined ? { endDate: data.endDate } : {}),
    ...(data.imageUrl !== undefined ? { imageUrl: data.imageUrl } : {}),
    ...(data.isCompleted !== undefined ? { isCompleted: data.isCompleted } : {}),
    ...(data.isRecentHighlight !== undefined ? { isRecentHighlight: data.isRecentHighlight } : {}),
    ...(data.status !== undefined ? { status: data.status } : {}),
    ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
    ...(data.photos !== undefined
      ? {
          photos: data.photos.map((photo, index) => ({
            imageUrl: photo.imageUrl,
            caption: photo.caption || "",
            sortOrder: photo.sortOrder ?? index,
          })),
        }
      : {}),
  });

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/events/${existing.slug}`);
  revalidatePath(`/events/${updated.slug}`);
  revalidatePath("/events");
  revalidatePath("/");
  return { success: true, event: updated };
}

export async function deleteEvent(id: string) {
  await requireAdmin();

  const deleted = await deleteEventRecord(id);

  revalidatePath("/admin");
  revalidatePath("/admin/events");
  revalidatePath(`/events/${deleted.slug}`);
  revalidatePath("/events");
  revalidatePath("/");
  return { success: true };
}

// ─── Exam Results Actions ───────────────────────────────────────────────────

export interface ExamResultFormData {
  title: string;
  examType: string;
  academicYear: string;
  gradeLevel: string;
  stream?: string;
  summary?: string;
  resultFileUrl?: string;
  resultFileType?: "pdf" | "image" | null;
  resultFileName?: string;
  publishedDate: string; // ISO date string
  status: PublicationStatus;
  isFeatured?: boolean;
}

export async function createExamResult(data: ExamResultFormData) {
  const user = await requireAdmin();

  const created = await createExamResultRecord(
    {
      title: data.title,
      examType: data.examType || "Terminal Exam",
      academicYear: data.academicYear,
      gradeLevel: data.gradeLevel,
      stream: data.stream,
      summary: data.summary,
      resultFileUrl: data.resultFileUrl,
      resultFileType: data.resultFileType,
      resultFileName: data.resultFileName,
      publishedDate: data.publishedDate,
      status: data.status,
      isFeatured: !!data.isFeatured,
    },
    user.id
  );

  revalidatePath("/admin");
  revalidatePath("/admin/results");
  revalidatePath("/");
  return { success: true, result: created };
}

export async function updateExamResult(id: string, data: Partial<ExamResultFormData>) {
  await requireAdmin();

  const updated = await updateExamResultRecord(id, data);

  revalidatePath("/admin");
  revalidatePath("/admin/results");
  revalidatePath("/");
  return { success: true, result: updated };
}

export async function deleteExamResult(id: string) {
  await requireAdmin();

  await deleteExamResultRecord(id);

  revalidatePath("/admin");
  revalidatePath("/admin/results");
  revalidatePath("/");
  return { success: true };
}

// ─── Career Vacancies Actions ───────────────────────────────────────────────

export interface VacancyFormData {
  title: string;
  department: string;
  employmentType: EmploymentType;
  openings: number;
  qualification: string;
  experience?: string;
  salaryRange?: string;
  description: string;
  applicationInstructions?: string;
  contactEmail?: string;
  contactPhone?: string;
  attachmentUrl?: string;
  publishedDate?: string;
  deadline?: string;
  status: VacancyStatus;
  isFeatured?: boolean;
}

export async function createVacancy(data: VacancyFormData) {
  const user = await requireAdmin();

  const created = await createVacancyRecord(
    {
      title: data.title,
      department: data.department,
      employmentType: data.employmentType,
      openings: data.openings,
      qualification: data.qualification,
      experience: data.experience,
      salaryRange: data.salaryRange,
      description: data.description,
      applicationInstructions: data.applicationInstructions,
      contactEmail: data.contactEmail,
      contactPhone: data.contactPhone,
      attachmentUrl: data.attachmentUrl,
      publishedDate: data.publishedDate,
      deadline: data.deadline,
      status: data.status,
      isFeatured: !!data.isFeatured,
    },
    user.id
  );

  revalidatePath("/admin");
  revalidatePath("/admin/vacancies");
  revalidatePath("/");
  return { success: true, vacancy: created };
}

export async function updateVacancy(id: string, data: Partial<VacancyFormData>) {
  await requireAdmin();

  const updated = await updateVacancyRecord(id, data);

  revalidatePath("/admin");
  revalidatePath("/admin/vacancies");
  revalidatePath("/");
  return { success: true, vacancy: updated };
}

export async function deleteVacancy(id: string) {
  await requireAdmin();

  await deleteVacancyRecord(id);

  revalidatePath("/admin");
  revalidatePath("/admin/vacancies");
  revalidatePath("/");
  return { success: true };
}

// ─── Gallery Media Actions ──────────────────────────────────────────────────

export interface GalleryFormData {
  title?: string;
  description?: string;
  imageUrl: string;
  categoryId?: string;
  isFeatured?: boolean;
  isPublished?: boolean;
}

export async function createGalleryMedia(data: GalleryFormData) {
  await requireAdmin();

  const created = await db.galleryMedia.create({
    data: {
      title: data.title?.trim() || null,
      description: data.description?.trim() || null,
      imageUrl: data.imageUrl.trim(),
      categoryId: data.categoryId || null,
      isFeatured: !!data.isFeatured,
      isPublished: data.isPublished !== undefined ? data.isPublished : true,
    },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { success: true, media: created };
}

export async function deleteGalleryMedia(id: string) {
  await requireAdmin();

  await db.galleryMedia.delete({
    where: { id },
  });

  revalidatePath("/admin");
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { success: true };
}

// ─── Achievements Actions ───────────────────────────────────────────────────

export interface AchievementFormData {
  title: string;
  description?: string;
  category?: string;
  year?: number | null;
  imageUrl?: string;
  isPublished?: boolean;
  sortOrder?: number;
}

export async function createAchievement(data: AchievementFormData) {
  await requireAdmin();

  const created = await createAchievementRecord({
    title: data.title,
    description: data.description,
    category: data.category,
    year: data.year ?? null,
    imageUrl: data.imageUrl,
    isPublished: data.isPublished !== undefined ? data.isPublished : true,
    sortOrder: data.sortOrder ?? 0,
  });

  revalidatePath("/admin");
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { success: true, achievement: created };
}

export async function updateAchievement(id: string, data: Partial<AchievementFormData>) {
  await requireAdmin();

  const updated = await updateAchievementRecord(id, data);

  revalidatePath("/admin");
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { success: true, achievement: updated };
}

export async function deleteAchievement(id: string) {
  await requireAdmin();

  await deleteAchievementRecord(id);

  revalidatePath("/admin");
  revalidatePath("/admin/gallery");
  revalidatePath("/gallery");
  return { success: true };
}

// ─── School Settings Actions ────────────────────────────────────────────────

export interface SchoolProfileFormData {
  name: string;
  nameNepali?: string;
  tagline?: string;
  description?: string;
  address: string;
  phone: string;
  email?: string;
  website?: string;
  facebookUrl?: string;
  officeHoursStart?: string;
  officeHoursEnd?: string;
}

export async function updateSchoolProfile(data: SchoolProfileFormData) {
  await requireAdmin();

  const existingProfile = await db.schoolProfile.findFirst();

  let profile;
  if (existingProfile) {
    profile = await db.schoolProfile.update({
      where: { id: existingProfile.id },
      data: {
        name: data.name.trim(),
        nameNepali: data.nameNepali?.trim() || null,
        tagline: data.tagline?.trim() || null,
        description: data.description?.trim() || null,
        address: data.address.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        website: data.website?.trim() || null,
        facebookUrl: data.facebookUrl?.trim() || null,
        officeHoursStart: data.officeHoursStart?.trim() || null,
        officeHoursEnd: data.officeHoursEnd?.trim() || null,
      },
    });
  } else {
    profile = await db.schoolProfile.create({
      data: {
        name: data.name.trim(),
        nameNepali: data.nameNepali?.trim() || null,
        tagline: data.tagline?.trim() || null,
        description: data.description?.trim() || null,
        address: data.address.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim() || null,
        website: data.website?.trim() || null,
        facebookUrl: data.facebookUrl?.trim() || null,
        officeHoursStart: data.officeHoursStart?.trim() || null,
        officeHoursEnd: data.officeHoursEnd?.trim() || null,
      },
    });
  }

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/");
  return { success: true, profile };
}
