import { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { CampusTourViewer } from "@/components/virtual-tour/CampusTourViewer";
import { AdmissionCTA } from "@/components/home/AdmissionCTA";
import { images } from "@/config/images";
import { generatePageMeta } from "@/lib/seo";

export const metadata: Metadata = generatePageMeta({
  title: "Virtual Campus Tour | Classrooms, Labs, Library & Grounds",
  description:
    "Explore the campus zones of Purwanchal Secondary Boarding School Pathshala College in Itahari-20, Tarahara, Sunsari through an interactive walkthrough.",
});

export default function VirtualTourPage() {
  return (
    <div className="w-full flex flex-col">
      <PageHero
        title={
          <>
            Virtual{" "}
            <span className="font-editorial italic font-medium text-sun-300">
              campus tour
            </span>
            .
          </>
        }
        description="Preview the academic blocks, laboratories, library, sports arena, and transport facilities at our Tarahara campus."
        image={images.campusWide}
        crumbs={[{ label: "Virtual tour" }]}
      />
      <CampusTourViewer />
      <AdmissionCTA />
    </div>
  );
}
