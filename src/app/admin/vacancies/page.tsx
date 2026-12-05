import { redirect } from "next/navigation";
import { Vacancy } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { VacanciesClient } from "@/components/admin/VacanciesClient";

export const instant = false;

export const metadata = {
  title: "Career Vacancies CMS | Administrative Portal",
  description: "Manage faculty and staff recruitment openings for Purwanchal Secondary Boarding School Pathshala College.",
};

export default async function AdminVacanciesPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  let vacancies: Vacancy[] = [];
  let loadError = false;

  try {
    vacancies = await db.vacancy.findMany({
      orderBy: [{ publishedDate: "desc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    console.error("[Admin Vacancies Fetch Error]", error);
    loadError = true;
  }

  return <VacanciesClient initialVacancies={vacancies} loadError={loadError} />;
}
