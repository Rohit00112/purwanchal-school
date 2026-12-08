import Link from "next/link";
import { Phone, ArrowRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const steps = [
  {
    num: "01",
    title: "Submit Enquiry",
    desc: "Complete the online admission enquiry form or visit the school administrative office in Tarahara."
  },
  {
    num: "02",
    title: "Campus Interaction",
    desc: "Tour the facilities and discuss the academic curriculum and expectations with teachers."
  },
  {
    num: "03",
    title: "Placement Assessment",
    desc: "Age-appropriate diagnostic assessment to understand your child's learning stage and subject readiness."
  },
  {
    num: "04",
    title: "Confirm Enrollment",
    desc: "Complete documentation, transport registration, and obtain academic books and uniforms."
  }
];

export function AdmissionCTA() {
  return (
    <section className="bg-white py-12 sm:py-16 border-b border-line overflow-hidden">
      <div className="shell">
        <Reveal delay={0.1} y={15} className="overflow-hidden rounded-2xl bg-brand-900 p-6 sm:p-8 lg:p-12 text-white">
          <div className="max-w-3xl">
            <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-sun-300">
              New Academic Session Admissions
            </p>

            <h2 className="mt-2 text-[2rem] leading-[2.5rem] sm:text-[2.5rem] sm:leading-[3rem] font-bold tracking-tight text-white">
              Begin Your Child&apos;s Educational Journey at Purwanchal.
            </h2>

            <p className="mt-4 text-base leading-6 text-white/85">
              Admissions are open for Nursery through Grade 9, Grade 11 (+2 in Management,
              Science, and Hotel Management), and BBS (TU). We welcome families to visit our Tarahara campus
              and discover our supportive learning community.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <Link
                href="/admissions"
                className="btn btn-sun group text-center"
              >
                Apply for Admission
                <ArrowRight className="size-4 ml-1 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <a
                href={`tel:${siteConfig.phone}`}
                className="btn btn-ghost-light text-center"
              >
                <Phone className="size-4 mr-1 text-sun-300" aria-hidden="true" />
                Call Admissions: {siteConfig.phone}
              </a>
            </div>

            <p className="mt-4 text-sm leading-5 text-white/80">
              Office Hours: {siteConfig.officeHours.days}, {siteConfig.officeHours.start} to {siteConfig.officeHours.end} · Location: Itahari-20, Tarahara
            </p>
          </div>

          {/* 4 Steps Roadmap with Staggered Entrance */}
          <div className="mt-8 border-t border-white/15 pt-8">
            <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-sun-300">
              Step-by-Step Admission Process
            </p>
            <StaggerContainer className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.07}>
              {steps.map((st) => (
                <StaggerItem key={st.num}>
                  <div className="rounded-lg border border-white/15 bg-white/5 p-6 transition-colors hover:border-white/25 hover:bg-white/10">
                    <span className="text-xl leading-7 font-bold text-sun-300">
                      {st.num}
                    </span>
                    <h3 className="mt-2 text-lg leading-7 font-bold text-white">
                      {st.title}
                    </h3>
                    <p className="mt-2 text-base leading-6 text-white/85">
                      {st.desc}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
