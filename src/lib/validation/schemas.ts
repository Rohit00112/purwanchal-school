import { z } from "zod";

const urlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      (val.startsWith("/") && !val.startsWith("//")) ||
      /^https?:\/\/.+/i.test(val),
    "Please enter a valid http(s) URL or local upload path"
  );

const validDateStringSchema = z
  .string()
  .trim()
  .refine((val) => !isNaN(new Date(val).getTime()), "Please provide a valid date");

const optionalDateStringSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || !isNaN(new Date(val).getTime()),
    "Please provide a valid date"
  );

export const admissionInquirySchema = z.object({
  parentName: z
    .string()
    .min(2, "Parent/Guardian name must be at least 2 characters")
    .max(100, "Name is too long"),
  studentName: z
    .string()
    .min(2, "Student name must be at least 2 characters")
    .max(100, "Name is too long"),
  contactNumber: z
    .string()
    .min(7, "Please enter a valid contact number")
    .max(20, "Contact number is too long")
    .regex(/^[+\d\s()-]+$/, "Please enter a valid phone number"),
  email: z
    .string()
    .email("Please enter a valid email address")
    .optional()
    .or(z.literal("")),
  currentSchool: z.string().max(200).optional().or(z.literal("")),
  applyingGrade: z.string().min(1, "Please select a grade"),
  academicYear: z.string().optional().or(z.literal("")),
  message: z.string().max(1000, "Message is too long").optional().or(z.literal("")),
});

export type AdmissionInquiryInput = z.infer<typeof admissionInquirySchema>;

export const contactFormSchema = z.object({
  fullName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .max(20)
    .regex(/^[+\d\s()-]*$/, "Please enter a valid phone number")
    .optional()
    .or(z.literal("")),
  subject: z
    .string()
    .min(3, "Subject must be at least 3 characters")
    .max(200, "Subject is too long"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(2000, "Message is too long"),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const newsArticleSchema = z.object({
  title: z.string().min(3).max(300),
  slug: z.string().min(3).max(300),
  excerpt: z.string().max(500).optional().or(z.literal("")),
  content: z.string().min(10),
  imageUrl: urlOrPathSchema.optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  metaTitle: z.string().max(100).optional().or(z.literal("")),
  metaDesc: z.string().max(300).optional().or(z.literal("")),
});

export type NewsArticleInput = z.infer<typeof newsArticleSchema>;

export const eventPhotoSchema = z.object({
  imageUrl: urlOrPathSchema.refine((v) => v.length > 0, "Photo URL is required"),
  caption: z.string().trim().max(300).optional().or(z.literal("")),
  sortOrder: z.number().int().min(0).default(0),
});

export type EventPhotoInput = z.infer<typeof eventPhotoSchema>;

export const eventSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(300),
  slug: z.string().trim().min(2).max(300).optional().or(z.literal("")),
  category: z.string().trim().min(1).max(80).default("General"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  content: z.string().trim().max(10000).optional().or(z.literal("")),
  recapSummary: z.string().trim().max(2000).optional().or(z.literal("")),
  highlights: z.string().trim().max(4000).optional().or(z.literal("")),
  imageUrl: urlOrPathSchema.optional().or(z.literal("")),
  location: z.string().trim().max(300).optional().or(z.literal("")),
  startDate: validDateStringSchema,
  endDate: optionalDateStringSchema.optional().or(z.literal("")),
  isCompleted: z.boolean().default(false),
  isRecentHighlight: z.boolean().default(false),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
  metaTitle: z.string().trim().max(100).optional().or(z.literal("")),
  metaDesc: z.string().trim().max(300).optional().or(z.literal("")),
  photos: z.array(eventPhotoSchema).max(30).optional(),
});

export const eventUpdateSchema = eventSchema.partial();

export type EventInput = z.infer<typeof eventSchema>;
export type EventUpdateInput = z.infer<typeof eventUpdateSchema>;

export const examResultSchema = z.object({
  title: z.string().trim().min(3, "Result title must be at least 3 characters").max(300),
  slug: z.string().trim().min(2).max(300).optional().or(z.literal("")),
  examType: z.string().trim().min(2, "Exam type is required").max(100).default("Terminal Exam"),
  academicYear: z.string().trim().min(4, "Academic year is required").max(30),
  gradeLevel: z.string().trim().min(1, "Grade or level is required").max(100),
  stream: z.string().trim().max(150).optional().or(z.literal("")),
  summary: z.string().trim().max(3000).optional().or(z.literal("")),
  resultFileUrl: urlOrPathSchema.optional().or(z.literal("")),
  resultFileType: z.enum(["pdf", "image"]).optional().or(z.literal("")).nullable(),
  resultFileName: z.string().trim().max(255).optional().or(z.literal("")),
  publishedDate: validDateStringSchema,
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
});

export const examResultUpdateSchema = examResultSchema.partial();

export type ExamResultInput = z.infer<typeof examResultSchema>;
export type ExamResultUpdateInput = z.infer<typeof examResultUpdateSchema>;

export const vacancySchema = z.object({
  title: z.string().trim().min(3, "Position title must be at least 3 characters").max(300),
  slug: z.string().trim().min(2).max(300).optional().or(z.literal("")),
  department: z.string().trim().min(2, "Department is required").max(150),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "TEMPORARY"])
    .default("FULL_TIME"),
  openings: z.coerce.number().int().min(1, "At least 1 opening is required").max(100).default(1),
  qualification: z.string().trim().min(3, "Qualification details are required").max(500),
  experience: z.string().trim().max(500).optional().or(z.literal("")),
  salaryRange: z.string().trim().max(200).optional().or(z.literal("")),
  description: z.string().trim().min(10, "Job description must be at least 10 characters").max(5000),
  applicationInstructions: z.string().trim().max(2000).optional().or(z.literal("")),
  contactEmail: z
    .string()
    .trim()
    .email("Please enter a valid contact email")
    .optional()
    .or(z.literal("")),
  contactPhone: z.string().trim().max(30).optional().or(z.literal("")),
  attachmentUrl: urlOrPathSchema.optional().or(z.literal("")),
  publishedDate: optionalDateStringSchema.optional().or(z.literal("")),
  deadline: optionalDateStringSchema.optional().or(z.literal("")),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "ARCHIVED"]).default("DRAFT"),
  isFeatured: z.boolean().default(false),
});

export const vacancyUpdateSchema = vacancySchema.partial();

export type VacancyInput = z.infer<typeof vacancySchema>;
export type VacancyUpdateInput = z.infer<typeof vacancyUpdateSchema>;

export const staffMemberSchema = z.object({
  name: z.string().min(2).max(100),
  role: z.enum([
    "PRINCIPAL",
    "VICE_PRINCIPAL",
    "MANAGEMENT",
    "TEACHER",
    "ADMIN_STAFF",
    "SUPPORT_STAFF",
  ]),
  designation: z.string().max(200).optional().or(z.literal("")),
  department: z.string().max(100).optional().or(z.literal("")),
  qualification: z.string().max(300).optional().or(z.literal("")),
  bio: z.string().max(2000).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  joinedYear: z.number().int().min(1950).max(2100).optional().nullable(),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
});

export type StaffMemberInput = z.infer<typeof staffMemberSchema>;

export const facilitySchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200),
  description: z.string().max(2000).optional().or(z.literal("")),
  features: z.string().max(2000).optional().or(z.literal("")),
  imageUrl: z.string().url().optional().or(z.literal("")),
  iconName: z.string().max(50).optional().or(z.literal("")),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(false),
});

export type FacilityInput = z.infer<typeof facilitySchema>;

export const galleryMediaSchema = z.object({
  title: z.string().max(200).optional().or(z.literal("")),
  description: z.string().max(500).optional().or(z.literal("")),
  imageUrl: urlOrPathSchema.refine((v) => v.length > 0, "Photo URL is required"),
  thumbnailUrl: urlOrPathSchema.optional().or(z.literal("")),
  categoryId: z.string().optional().or(z.literal("")),
  mediaType: z.string().default("image"),
  videoUrl: urlOrPathSchema.optional().or(z.literal("")),
  sortOrder: z.number().int().default(0),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export type GalleryMediaInput = z.infer<typeof galleryMediaSchema>;

export const achievementSchema = z.object({
  title: z.string().trim().min(3, "Achievement title must be at least 3 characters").max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  category: z.string().trim().max(80).optional().or(z.literal("")),
  year: z
    .preprocess(
      (val) => (val === "" || val === null || val === undefined ? null : val),
      z.coerce.number().int().min(1990, "Year must be 1990 or later").max(2100).nullable()
    )
    .optional(),
  imageUrl: urlOrPathSchema.optional().or(z.literal("")),
  isPublished: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const achievementUpdateSchema = achievementSchema.partial();

export type AchievementInput = z.infer<typeof achievementSchema>;
export type AchievementUpdateInput = z.infer<typeof achievementUpdateSchema>;
