import { Metadata } from "next";
import { AcademicsHero } from "@/components/academics/AcademicsHero";
import { ProgramLevelsList } from "@/components/academics/ProgramLevelsList";
import { PlusTwoDetail } from "@/components/academics/PlusTwoDetail";
import { BbsTuSection } from "@/components/academics/BbsTuSection";
import { AcademicCalendarSection } from "@/components/academics/AcademicCalendarSection";
import { AdmissionCTA } from "@/components/home/AdmissionCTA";
import { generatePageMeta } from "@/lib/seo";

export const metadata: Metadata = generatePageMeta({
  title: "Courses & Programs | Nursery to +2 (NEB) & BBS (TU)",
  description:
    "Explore courses at Purwanchal Secondary Boarding School Pathshala College in Tarahara, Sunsari: ECD through SEE, NEB +2 (Management, Science, Hotel Management), and Tribhuvan University BBS.",
});

export default function CoursesPage() {
  return (
    <div className="w-full flex flex-col">
      <AcademicsHero />
      <ProgramLevelsList />
      <PlusTwoDetail />
      <BbsTuSection />
      <AcademicCalendarSection />
      <AdmissionCTA />
    </div>
  );
}
