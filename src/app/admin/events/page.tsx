import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { EventsClient } from "@/components/admin/EventsClient";

export const instant = false;

export const metadata = {
  title: "Calendar & Events CMS | Administrative Portal",
  description: "Manage school events and academic calendar for Purwanchal Secondary Boarding School Pathshala College.",
};

type EventWithPhotos = Prisma.EventGetPayload<{
  include: { photos: true };
}>;

export default async function AdminEventsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  let events: EventWithPhotos[] = [];
  let loadError = false;
  try {
    events = await db.event.findMany({
      include: {
        photos: {
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { startDate: "desc" },
    });
  } catch (error) {
    console.error("[Admin Events Fetch Error]", error);
    loadError = true;
  }

  return <EventsClient initialEvents={events} loadError={loadError} />;
}
