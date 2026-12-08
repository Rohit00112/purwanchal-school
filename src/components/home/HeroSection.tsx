import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, CheckCircle } from "lucide-react";
import { images } from "@/config/images";
import { siteConfig } from "@/config/site";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const credentials = [
  {
    title: "Established 1994 AD",
    sub: "2051 Bikram Sambat",
    desc: "30+ years of dedicated service in Sunsari"
  },
  {
    title: "Nursery to Grade 12",
    sub: "Complete Schooling",
    desc: "From Early Childhood to Higher Secondary"
  },
  {
    title: "+2 & BBS (TU)",
    sub: "NEB & TU Affiliated",
    desc: "Management, Science, Hotel Management & BBS"
  },
  {
    title: "Tarahara, Itahari-20",
    sub: "Koshi Province",
    desc: "Safe campus with extensive bus coverage"
  }
];

export function HeroSection() {
  return (
    <section className="bg-white border-b border-line overflow-hidden">
      {/* Main Hero Split */}
      <div className="shell py-10 sm:py-12 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          
          {/* Left Column: Institutional Story & Identity */}
          <Reveal className="lg:col-span-7" delay={0.05} y={15}>
            {/* Authentic Institutional Header Tag */}
            <div className="flex flex-wrap items-center gap-2 text-sm leading-5 font-semibold uppercase tracking-wide text-brand-700">
              <span>Estd. 1994 AD / 2051 BS</span>
              <span className="text-slate-300">·</span>
              <span>Itahari-20, Tarahara, Sunsari</span>
              <span className="text-slate-300">·</span>
              <span>NEB Nepal</span>
            </div>

            {/* Clear Editorial Headline */}
            <h1 className="mt-4 text-[2.25rem] leading-[2.75rem] sm:text-[3rem] sm:leading-[3.5rem] lg:text-[3.5rem] lg:leading-[4rem] font-bold tracking-tight text-ink">
              Purwanchal Secondary Boarding School Pathshala College
            </h1>

            <p className="mt-4 text-xl leading-7 text-brand-700 font-semibold">
              Building Knowledge, Inspiring Character and Academic Discipline.
            </p>

            <p className="mt-4 max-w-2xl text-base leading-6 sm:text-lg sm:leading-7 text-ink-soft">
              For three decades, Purwanchal has provided children in Eastern Nepal with a disciplined,
              caring, and academically rigorous environment. Teaching Nursery through Grade 10 SEE preparation,
              Higher Secondary (+2) in Management, Science, and Hotel Management, and Tribhuvan University BBS.
            </p>

            {/* Direct Action Buttons with Micro-transitions */}
            <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/admissions"
                className="btn btn-primary group shadow-xs"
              >
                Apply for Admission
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                className="btn btn-outline"
              >
                Explore Courses
              </Link>
            </div>

            {/* Quick Contact & Office Hours */}
            <div className="mt-8 flex flex-wrap items-center gap-y-2 gap-x-6 border-t border-line pt-6 text-sm leading-5 text-ink-soft">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle className="size-4 text-brand-700" aria-hidden="true" />
                Affiliated with National Examination Board (NEB)
              </span>
              <a
                href={`tel:${siteConfig.phone}`}
                className="flex items-center gap-2 font-semibold text-brand-700 hover:underline transition-colors"
              >
                <Phone className="size-4" aria-hidden="true" />
                Office: {siteConfig.phone}
              </a>
            </div>
          </Reveal>

          {/* Right Column: Campus Photograph with Gentle Zoom on Card Hover */}
          <Reveal className="lg:col-span-5" delay={0.2} y={20}>
            <div className="group overflow-hidden rounded-xl border border-line bg-slate-bg shadow-sm transition-shadow duration-300 hover:shadow-md">
              <div className="relative aspect-[4/3.2] w-full overflow-hidden bg-slate-100 sm:aspect-[4/3.4]">
                <Image
                  src={images.campusWide}
                  alt="Purwanchal Secondary Boarding School Pathshala College Campus in Tarahara, Itahari-20, Sunsari"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>

              {/* Clean caption strip */}
              <div className="border-t border-line bg-white p-4 transition-colors group-hover:bg-slate-50/60">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-base leading-6 font-bold text-ink">
                      Purwanchal Main Campus
                    </p>
                    <p className="text-sm leading-5 text-ink-soft mt-1">
                      Itahari-20, Tarahara, Sunsari, Koshi Province
                    </p>
                  </div>
                  <span className="rounded bg-brand-50 px-2.5 py-1 text-sm leading-5 font-semibold text-brand-700 shrink-0">
                    Estd. 1994
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

        </div>
      </div>

      {/* Horizontal Institutional Credentials Strip with Staggered Entrance */}
      <div className="border-t border-line bg-slate-bg">
        <div className="shell py-6">
          <StaggerContainer className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-line" staggerDelay={0.07}>
            {credentials.map((item, idx) => (
              <StaggerItem
                key={item.title}
                className={idx > 0 ? "lg:pl-6" : ""}
              >
                <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-brand-700">
                  {item.sub}
                </p>
                <p className="mt-1 text-lg leading-7 font-bold text-ink">
                  {item.title}
                </p>
                <p className="mt-1 text-sm leading-5 text-ink-soft">
                  {item.desc}
                </p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </div>
    </section>
  );
}
