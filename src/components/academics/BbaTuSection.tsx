import Link from "next/link";
import { BriefcaseBusiness, Calculator, Check, Globe2, GraduationCap, Laptop } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const bbaCurriculumPillars = [
  {
    icon: Calculator,
    title: "Accounting & Finance",
    items: [
      "Financial & Cost Accounting",
      "Corporate Finance & Financial Markets",
      "Taxation, Auditing & Investment Analysis",
    ],
  },
  {
    icon: BriefcaseBusiness,
    title: "Management & Marketing",
    items: [
      "Principles of Management & Organizational Behavior",
      "Marketing Management & Consumer Behavior",
      "Human Resource & Strategic Management",
    ],
  },
  {
    icon: Laptop,
    title: "Economics, Quantitative & IT",
    items: [
      "Microeconomics & Macroeconomics",
      "Business Statistics & Quantitative Techniques",
      "Management Information Systems & E-Commerce",
    ],
  },
  {
    icon: Globe2,
    title: "Research & Industry Practice",
    items: [
      "Business Research Methodology",
      "Entrepreneurship & Business Plan Lab",
      "Summer Project & Supervised Corporate Internship",
    ],
  },
];

const bbaSpecs = [
  { label: "Affiliation", value: "Tribhuvan University (TU), Faculty of Management" },
  { label: "Duration", value: "4 Years / 8 Semesters (120 Credit Hours)" },
  { label: "Eligibility", value: "NEB +2 or equivalent (min. D+ / 1.8 CGPA per TU norms)" },
  { label: "Entrance Requirement", value: "TU CMAT Entrance Examination & Personal Interview" },
];

export function BbaTuSection() {
  return (
    <section id="bba" className="scroll-mt-24 border-t border-line bg-slate-bg py-20 sm:py-24 lg:py-28">
      <div className="shell">
        <SectionHeading
          badge="Undergraduate Management Program"
          title={
            <>
              Bachelor of Business Administration{" "}
              <span className="font-editorial italic font-medium text-brand-600">(BBA - TU)</span>.
            </>
          }
          description="Affiliated with Tribhuvan University (Faculty of Management), preparing graduates for banking, corporate leadership, entrepreneurship, and MBA pathways."
        />

        {/* Key Specs Grid */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {bbaSpecs.map((spec) => (
            <div key={spec.label} className="rounded-lg border border-line bg-white p-5">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">
                {spec.label}
              </p>
              <p className="mt-1.5 font-serif text-sm font-bold text-ink leading-snug">
                {spec.value}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Curriculum Pillars */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {bbaCurriculumPillars.map(({ icon: Icon, title, items }) => (
            <div key={title} className="flex h-full flex-col rounded-lg border border-line bg-white p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-serif text-lg font-bold text-ink">{title}</h3>
              <ul className="mt-3 space-y-2 text-xs text-ink-soft">
                {items.map((item) => (
                  <li key={item} className="flex items-start gap-2 leading-relaxed">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-brand-600" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* CTA Banner */}
        <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-lg bg-brand-900 px-7 py-8 text-white sm:flex-row sm:items-center sm:px-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sun-300">
              <GraduationCap className="size-4" aria-hidden="true" />
              <span>CMAT Counseling &amp; Admissions</span>
            </div>
            <h3 className="mt-1.5 text-xl font-extrabold text-white">
              Apply for BBA (Tribhuvan University)
            </h3>
            <p className="mt-1 text-sm text-white/80">
              Contact the college admissions desk in Tarahara for CMAT preparation schedules, fee structure, and scholarship criteria.
            </p>
          </div>
          <Link href="/admissions#inquiry-form" className="btn btn-sun shrink-0">
            Inquire for BBA (TU)
          </Link>
        </div>
      </div>
    </section>
  );
}
