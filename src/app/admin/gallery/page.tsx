import { redirect } from "next/navigation";
import { Achievement, GalleryCategory, Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { GalleryClient } from "@/components/admin/GalleryClient";

export const instant = false;

export const metadata = {
  title: "Campus Gallery CMS | Administrative Portal",
  description: "Manage campus photographs and event galleries for Purwanchal Secondary Boarding School Pathshala College.",
};

export default async function AdminGalleryPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  let media: Prisma.GalleryMediaGetPayload<{ include: { category: true } }>[] = [];
  let categories: GalleryCategory[] = [];
  let achievements: Achievement[] = [];

  try {
    [media, categories, achievements] = await Promise.all([
      db.galleryMedia.findMany({
        include: { category: true },
        orderBy: { createdAt: "desc" },
      }),
      db.galleryCategory.findMany({
        orderBy: { sortOrder: "asc" },
      }),
      db.achievement.findMany({
        orderBy: [{ sortOrder: "asc" }, { year: "desc" }, { createdAt: "desc" }],
      }),
    ]);
  } catch (error) {
    console.error("[Admin Gallery Fetch Error]", error);
  }

  return (
    <GalleryClient
      initialMedia={media}
      categories={categories}
      initialAchievements={achievements}
    />
  );
}
