import {
  UserRole,
  PublicationStatus,
  InquiryStatus,
  MessageStatus,
  StaffRole,
  ProgramLevel,
  EmploymentType,
  VacancyStatus,
} from "@prisma/client";

export type {
  UserRole,
  PublicationStatus,
  InquiryStatus,
  MessageStatus,
  StaffRole,
  ProgramLevel,
  EmploymentType,
  VacancyStatus,
};

export interface NavLink {
  label: string;
  href: string;
  children?: NavLink[];
}

export interface PageMeta {
  title: string;
  description: string;
  ogImage?: string;
  canonical?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface DashboardStats {
  totalInquiries: number;
  newInquiries: number;
  unreadMessages: number;
  publishedNews: number;
  upcomingEvents: number;
  recentEvents: number;
  publishedResults: number;
  openVacancies: number;
  totalGalleryImages: number;
  totalStaff: number;
}
