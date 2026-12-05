import { PageHero } from "@/components/shared/PageHero";
import { images } from "@/config/images";

export function GalleryHero() {
  return (
    <PageHero
      title={
        <>
          Moments of{" "}
          <span className="font-editorial italic font-medium text-sun-300">
            Learning &amp; Achievement
          </span>
          .
        </>
      }
      description="Explore classroom learning, science and computer laboratories, sports activities, and school achievements at Purwanchal Secondary Boarding School Pathshala College."
      image={images.children}
      crumbs={[{ label: "Gallery" }]}
    >
      <a href="#achievements" className="btn btn-sun">
        Achievements Showcase
      </a>
      <a href="#campus-photos" className="btn btn-ghost-light">
        Browse Photo Gallery
      </a>
    </PageHero>
  );
}
