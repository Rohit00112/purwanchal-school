import { PageHero } from "@/components/shared/PageHero";
import { images } from "@/config/images";

export function AcademicsHero() {
  return (
    <PageHero
      title={
        <>
          Courses from{" "}
          <span className="font-editorial italic font-medium text-sun-300">Nursery to BBA (TU)</span>.
        </>
      }
      description="School divisions from Nursery through SEE, NEB +2 streams in Management, Science, and Hotel Management, and Tribhuvan University BBA."
      image={images.lecture}
      crumbs={[{ label: "Courses" }]}
    />
  );
}
