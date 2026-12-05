import { redirect } from "next/navigation";
import { ExamResult } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ResultsClient } from "@/components/admin/ResultsClient";

export const instant = false;

export const metadata = {
  title: "Exam Results CMS | Administrative Portal",
  description: "Publish and manage examination result notices and PDF or image marksheets.",
};

export default async function AdminResultsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  let results: ExamResult[] = [];
  let loadError = false;

  try {
    results = await db.examResult.findMany({
      orderBy: [{ publishedDate: "desc" }, { createdAt: "desc" }],
    });
  } catch (error) {
    console.error("[Admin Results Fetch Error]", error);
    loadError = true;
  }

  return <ResultsClient initialResults={results} loadError={loadError} />;
}
