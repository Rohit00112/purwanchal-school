import Link from "next/link";
import { BriefcaseBusiness, Calculator, Check, Globe2, GraduationCap, LineChart } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const bbsCurriculumPillars = [
  {
    icon: Calculator,
    title: "Accounting & Finance",
    items: [
      "Accounting for Financial Analysis & Cost Management",
      "Fundamentals of Financial Management",
      "Taxation, Auditing & Financial Markets",
    ],
  },
  {
    icon: BriefcaseBusiness,
    title: "Management & Marketing",
    items: [
      "Principles of Management & Organizational Behavior",
      "Fundamentals of Marketing & Strategy",
      "Business Law & Corporate Environment",
    ],
  },
  {
    icon: LineChart,
    title: "Economics, Analytics & Research",
    items: [
      "Microeconomics & Macroeconomics",
      "Business English, Communication & Statistics",
      "Business Research Methods & Entrepreneurship",
    ],
  },
  {
    icon: Globe2,
    title: "4th Year Specialization & Project",
    items: [
      "Concentration: Accounting, Finance, Marketing, or Management",
      "Four-Week Organizational Fieldwork",
      "TU MGT 401 Final Project Report & Viva-Voce",
    ],
  },
];

const bbsSpecs = [
  { label: "Affiliation", value: "Tribhuvan University (TU), Faculty of Management" },
  { label: "Duration", value: "4 Years Annual System (Years 1 to 4)" },
  { label: "Eligibility", value: "NEB +2 or equivalent per TU FOM norms" },
  { label: "4th Year Focus", value: "Concentration Stream, Research & Final Project" },
];

export function BbsTuSection() {
  return (
    <section id="bbs" className="scroll-mt-24 border-t border-line bg-slate-bg py-12 sm:py-16">
      <div className="shell">
        <SectionHeading
          badge="Undergraduate Management Program"
          title={
            <>
              Bachelor of Business Studies{" "}
              <span className="text-brand-700">(BBS - TU)</span>.
            </>
          }
          description="Affiliated with Tribhuvan University (Faculty of Management), offering a four-year foundation in accounting, finance, economics, marketing, and management research."
        />

        {/* Key Specs Grid */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bbsSpecs.map((spec) => (
            <div key={spec.label} className="rounded-lg border border-line bg-white p-6">
              <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-brand-700">
                {spec.label}
              </p>
              <p className="mt-2 text-base leading-6 font-bold text-ink">
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Curriculum Pillars */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bbsCurriculumPillars.map(({ icon: Icon, title, items }) => (
            <div key={title} className="flex h-full flex-col rounded-lg border border-line bg-white p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-xl leading-7 font-bold text-ink">{title}</h3>
              <ul className="mt-4 space-y-2 text-base leading-6 text-ink-soft">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-lg bg-brand-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-sm leading-5 font-semibold uppercase tracking-wide text-sun-300">
              <GraduationCap className="size-4" aria-hidden="true" />
              <span>TU BBS Admissions &amp; Counseling</span>
            </div>
            <h3 className="mt-2 text-2xl leading-8 font-bold text-white">
              Apply for BBS (Tribhuvan University)
            </h3>
            <p className="mt-2 text-base leading-6 text-white/85">
              Contact the college admissions desk in Tarahara for 4-year BBS eligibility guidance, concentration streams, fee structure, and scholarship criteria.
            </p>
          </div>
          <Link href="/admissions#inquiry-form" className="btn btn-sun shrink-0">
            Inquire for BBS (TU)
          </Link>
        </div>
      </div>
    </section>
  );
}
