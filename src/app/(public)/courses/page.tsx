import { Metadata } from "next";
import { AcademicsHero } from "@/components/academics/AcademicsHero";
import { ProgramLevelsList } from "@/components/academics/ProgramLevelsList";
import { PlusTwoDetail } from "@/components/academics/PlusTwoDetail";
import { BbaTuSection } from "@/components/academics/BbaTuSection";
import { AcademicCalendarSection } from "@/components/academics/AcademicCalendarSection";
import { AdmissionCTA } from "@/components/home/AdmissionCTA";
import { generatePageMeta } from "@/lib/seo";

export const metadata: Metadata = generatePageMeta({
  title: "Courses & Programs | Nursery to +2 (NEB) & BBA (TU)",
  description:
    "Explore courses at Purwanchal Secondary Boarding School Pathshala College in Tarahara, Sunsari: ECD through SEE, NEB +2 (Management, Science, Hotel Management), and Tribhuvan University BBA.",
});

export default function CoursesPage() {
  return (
    <div className="w-full flex flex-col">
      <AcademicsHero />
      <ProgramLevelsList />
      <PlusTwoDetail />
      <BbaTuSection />
      <AcademicCalendarSection />
      <AdmissionCTA />
    </div>
  );
}
