import Link from "next/link";
import { 
  Award, 
  GraduationCap, 
  Trophy, 
  Globe2, 
  ArrowRight,
  CheckCircle2
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const milestones = [
  {
    icon: Award,
    stat: "1994 AD",
    title: "Established Institutional Heritage",
    desc: "Founded in 2051 BS as one of Tarahara's founding educational institutions, serving the educational needs of Itahari-20 and the greater Sunsari region."
  },
  {
    icon: GraduationCap,
    stat: "100%",
    title: "Dedicated Board Examination Mentorship",
    desc: "Rigorous academic preparation for the National Secondary Education Examination (SEE) and NEB +2 Board Exams, guiding students to top division outcomes."
  },
  {
    icon: Trophy,
    stat: "Podium",
    title: "Regional Inter-School Sports Meets",
    desc: "Active participation and top positions in district-level athletics, football tournaments, volleyball cups, and inter-school quiz championships."
  },
  {
    icon: Globe2,
    stat: "Alumni",
    title: "Graduates in Diverse Professional Fields",
    desc: "Our alumni community includes engineers, doctors, banking professionals, certified educators, business leaders, and civil servants contributing nationally and globally."
  }
];

export function AchievementsSection() {
  return (
    <section className="bg-white py-12 sm:py-16 border-b border-line overflow-hidden">
      <div className="shell">
        <SectionHeading
          badge="Institutional Record"
          title="Milestones Built on Three Decades of Dedication"
          description="Purwanchal Secondary Boarding School Pathshala College measures its success through the enduring character, academic discipline, and real-world accomplishments of its students."
        />

        <StaggerContainer className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.07}>
          {milestones.map((item) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={item.title}>
                <div className="card-interactive group flex h-full flex-col justify-between rounded-xl border border-line bg-slate-bg p-6 hover:border-brand-700 hover:bg-white">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex size-12 items-center justify-center rounded-lg bg-brand-50 text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition-colors duration-200">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <span className="text-lg leading-7 font-bold text-sun-600">
                        {item.stat}
                      </span>
                    </div>

                    <h3 className="mt-4 text-lg leading-7 font-bold text-ink group-hover:text-brand-700 transition-colors">
                      {item.title}
                    </h3>

                    <p className="mt-2 text-base leading-6 text-ink-soft">
                      {item.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-sm leading-5 font-semibold text-brand-700 border-t border-line/60 pt-4">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                    Verified institutional history
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>

        {/* Supporting statement */}
        <Reveal delay={0.2} y={15} className="mt-8 rounded-xl bg-brand-50 border border-brand-200/80 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h4 className="text-xl leading-7 font-bold text-brand-900">
              Committed to Continuing a Tradition of Excellence
            </h4>
            <p className="mt-2 text-base leading-6 text-brand-900/90">
              Every academic year, we refine our pedagogical approaches, upgrade science and computer lab resources, and expand sports facilities to better prepare each generation.
            </p>
          </div>
          <Link
            href="/about#history"
            className="btn btn-primary group shrink-0"
          >
            Read Institutional History
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
