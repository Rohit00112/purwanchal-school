import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Laptop, Trophy, Users } from "lucide-react";
import { images } from "@/config/images";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const pillars = [
  {
    icon: BookOpen,
    title: "Rigorous Academic Foundation",
    description: "Structured learning from Nursery to Grade 10 following the national curriculum with focus on English fluency, mathematical acumen, and scientific curiosity."
  },
  {
    icon: Laptop,
    title: "+2 (NEB) & BBS (TU) Pathways",
    description: "NEB-affiliated +2 streams in Management, Science, and Hotel Management, along with Tribhuvan University BBS."
  },
  {
    icon: Users,
    title: "Dedicated Faculty & Pastoral Care",
    description: "Experienced educators who provide close individual attention, structured character building, and regular parent-teacher collaboration."
  },
  {
    icon: Trophy,
    title: "Holistic Student Development",
    description: "Extracurricular exposure in athletics, football, volleyball, debate, quiz competitions, arts, and cultural celebrations."
  }
];

export function SchoolIntro() {
  return (
    <section className="bg-slate-bg py-12 sm:py-16 border-b border-line overflow-hidden">
      <div className="shell">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          
          {/* Left: Authentic Classroom Image with Clean Frame */}
          <Reveal className="lg:col-span-5" delay={0.1} y={15}>
            <div className="group overflow-hidden rounded-xl border border-line bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
              <div className="relative aspect-[4/3.8] w-full overflow-hidden bg-slate-100">
                <Image
                  src={images.heroClassroom}
                  alt="Classroom learning environment at Purwanchal Secondary Boarding School Pathshala College"
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              </div>
              <div className="border-t border-line bg-white p-4">
                <p className="text-base leading-6 font-bold text-ink">
                  Interactive Learning Environment
                </p>
                <p className="text-sm leading-5 text-ink-soft mt-1">
                  Small class sizes with dedicated teacher supervision from Nursery through Grade 12
                </p>
              </div>
            </div>
          </Reveal>

          {/* Right: Narrative & Four Pillars */}
          <Reveal className="lg:col-span-7" delay={0.2} y={15}>
            <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-brand-700">
              Institutional Profile
            </p>

            <h2 className="mt-2 text-[2rem] leading-[2.5rem] sm:text-[2.5rem] sm:leading-[3rem] font-bold tracking-tight text-ink">
              Nurturing Character, Intellect and Resilience in Every Student.
            </h2>

            <p className="mt-4 text-base leading-6 text-ink-soft">
              Purwanchal Secondary Boarding School Pathshala College is an established educational institution in Itahari-20,
              Tarahara, Sunsari. Founded in 1994 AD, the school has spent three decades nurturing disciplined,
              capable, and values-driven young minds who excel academically and contribute meaningfully to society.
            </p>

            <p className="mt-4 text-base leading-6 text-ink-soft">
              From the formative early childhood years to competitive Secondary Education Examinations (SEE) and
              specialized Higher Secondary (+2) education, we balance academic rigor with moral guidance,
              hands-on science and computer laboratory work, and supportive student mentorship.
            </p>

            {/* Four Pillars with Staggered Entrance */}
            <StaggerContainer className="mt-6 grid gap-4 sm:grid-cols-2" staggerDelay={0.08}>
              {pillars.map((item) => {
                const Icon = item.icon;
                return (
                  <StaggerItem
                    key={item.title}
                    className="card-interactive rounded-lg border border-line bg-white p-6 hover:border-brand-300"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-base leading-6 font-bold text-ink">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-base leading-6 text-ink-soft">
                      {item.description}
                    </p>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/about"
                className="btn btn-primary group"
              >
                About Our School
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="btn btn-outline"
              >
                Schedule a Campus Visit
              </Link>
            </div>
          </Reveal>

        </div>
      </div>
    </section>
  );
}
