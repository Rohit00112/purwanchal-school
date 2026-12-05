import { Metadata } from "next";
import { db } from "@/lib/db";
import { GalleryHero } from "@/components/gallery/GalleryHero";
import { GalleryGrid, type GalleryItem } from "@/components/gallery/GalleryGrid";
import {
  AchievementsShowcase,
  type AchievementShowcaseItem,
} from "@/components/gallery/AchievementsShowcase";
import { AdmissionCTA } from "@/components/home/AdmissionCTA";
import { generatePageMeta } from "@/lib/seo";

export const instant = false;

export const metadata: Metadata = generatePageMeta({
  title: "Gallery & Achievements | Campus Life, Labs, Sports & Milestones",
  description:
    "Explore photo memories and school achievements from Purwanchal Secondary Boarding School Pathshala College in Tarahara, Sunsari: laboratories, sports events, cultural programs, and academic milestones.",
});

export default async function GalleryPage() {
  let achievements: AchievementShowcaseItem[] = [];
  let customPhotos: GalleryItem[] = [];

  try {
    const [dbAchievements, dbMedia] = await Promise.all([
      db.achievement.findMany({
        where: { isPublished: true },
        orderBy: [{ sortOrder: "asc" }, { year: "desc" }, { createdAt: "desc" }],
        select: {
          id: true,
          title: true,
          description: true,
          category: true,
          year: true,
          imageUrl: true,
        },
      }),
      db.galleryMedia.findMany({
        where: { isPublished: true },
        include: { category: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      }),
    ]);

    achievements = dbAchievements;
    customPhotos = dbMedia.map((media) => ({
      id: `db-${media.id}`,
      title: media.title || "Campus photograph",
      category: media.category?.name || "Campus",
      alt: media.title || media.description || "Campus photograph at Purwanchal",
      image: media.imageUrl,
      caption: media.description || "Campus gallery archive",
    }));
  } catch (error) {
    console.error("[Public Gallery Fetch Error]", error);
  }

  return (
    <div className="w-full flex flex-col">
      <GalleryHero />
      <GalleryGrid customItems={customPhotos} />
      <AchievementsShowcase achievements={achievements} />
      <AdmissionCTA />
    </div>
  );
}
