import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  BriefcaseBusiness,
  Check,
  GraduationCap,
  UtensilsCrossed,
} from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Reveal, StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const academicLevels = [
  {
    tag: "Early Years",
    level: "Early Childhood (ECD)",
    grades: "Nursery, LKG & UKG",
    desc: "A warm, child-centered environment focused on sensory learning, phonetics, foundational vocabulary, numbers, and cooperative play habits.",
    features: ["Activity-based learning", "Phonics and reading corners", "Careful supervision"],
  },
  {
    tag: "Foundation",
    level: "Primary School",
    grades: "Grades 1 to 5",
    desc: "Developing solid comprehension in English, Nepali, mathematics, and environmental science with structured classroom habits and curiosity.",
    features: ["Bilingual literacy", "Introductory computer basics", "Moral and health education"],
  },
  {
    tag: "Middle Years",
    level: "Lower Secondary",
    grades: "Grades 6 to 8",
    desc: "Expanding conceptual thinking in science, mathematics, social studies, and computing with regular assessments and project assignments.",
    features: ["Hands-on lab experiments", "Language and debate sessions", "Physical education & sports"],
  },
  {
    tag: "Board Preparation",
    level: "Secondary School (SEE)",
    grades: "Grades 9 & 10",
    desc: "Targeted curriculum for the National Secondary Education Examination (SEE) with focused subject mastery, practice exams, and doubt-clearing clinics.",
    features: ["SEE test series & routines", "Comprehensive lab practicals", "Career guidance counseling"],
  },
];

const nebCompulsorySubjects = [
  {
    name: "Compulsory English",
    grades: "Grades 11 & 12",
  },
  {
    name: "Compulsory Nepali",
    grades: "Grades 11 & 12",
  },
  {
    name: "Social Studies & Life Skills / Mathematics",
    grades: "NEB Core Track",
  },
];

const plusTwoStreams = [
  {
    name: "Management",
    icon: BriefcaseBusiness,
    subjects: [
      "Accountancy",
      "Economics",
      "Business Studies",
      "Business Mathematics",
      "Marketing",
    ],
    outcome: "Prepares students for BBA, BBS, Chartered Accountancy (CA), and leadership careers.",
  },
  {
    name: "Science",
    icon: Atom,
    subjects: [
      "Physics",
      "Chemistry",
      "Mathematics",
      "Biology / Computer Science (Optional)",
    ],
    outcome: "Direct pathway to MBBS, Engineering (BE), BSc CSIT, IT, and pure science degrees.",
  },
  {
    name: "Hotel Management",
    icon: UtensilsCrossed,
    subjects: [
      "Hotel Management (Front Office, F&B & Housekeeping)",
      "Accountancy",
      "Economics",
      "Business Studies / Tourism & Hospitality",
    ],
    outcome: "Equips students for BHM, hospitality operations, tourism management, and culinary careers.",
  },
];

const bbaHighlights = [
  {
    title: "Tribhuvan University (TU) Curriculum",
    desc: "4-year (8-semester, 120-credit) management degree structured under TU Faculty of Management.",
  },
  {
    title: "Core Business & Analytics",
    desc: "Micro & Macroeconomics, Financial Accounting, Corporate Finance, Marketing, HR, and IT Systems.",
  },
  {
    title: "Practical Exposure & Internship",
    desc: "Case studies, business presentations, summer project report, and supervised industry internship.",
  },
];

export function AcademicPrograms() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24 border-b border-line overflow-hidden">
      <div className="shell">
        <SectionHeading
          badge="Curriculum & Pathways"
          title="Structured Courses from Nursery to BBA (TU)"
          description="A progressive educational framework spanning NEB school and +2 programs through Tribhuvan University (TU) undergraduate management."
          action={
            <Link
              href="/courses"
              className="btn btn-outline group !text-xs sm:!text-sm"
            >
              View All Courses
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          }
        />

        {/* 4 Core Schooling Levels */}
        <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4" staggerDelay={0.07}>
          {academicLevels.map((lvl) => (
            <StaggerItem key={lvl.level}>
              <div className="card-interactive flex h-full flex-col justify-between rounded-xl border border-line bg-slate-bg p-6 hover:border-brand-700 hover:bg-white">
                <div>
                  <span className="inline-block rounded bg-brand-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                    {lvl.tag}
                  </span>

                  <h3 className="mt-3 font-serif text-lg font-bold text-ink">
                    {lvl.level}
                  </h3>
                  <p className="text-xs font-semibold text-sun-500 uppercase tracking-wide mt-0.5">
                    {lvl.grades}
                  </p>

                  <p className="mt-3 text-xs leading-relaxed text-slate-600">
                    {lvl.desc}
                  </p>

                  <ul className="mt-4 space-y-1.5 border-t border-line/80 pt-3 text-[11px] text-slate-600">
                    {lvl.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="size-3 text-brand-600 shrink-0" aria-hidden="true" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/courses"
                  className="mt-6 inline-flex min-h-[44px] items-center text-xs font-bold text-brand-700 hover:underline"
                >
                  Learn more about {lvl.level} →
                </Link>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Higher Secondary (+2) NEB Affiliated Subjects Block */}
        <Reveal delay={0.2} y={20} className="mt-10 overflow-hidden rounded-xl border border-brand-800 bg-brand-900 p-7 text-white sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-sun-300">
                National Examination Board (NEB) Affiliated Subjects
              </span>
              <h3 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-white leading-snug">
                Higher Secondary (+2) Education: Grades 11 &amp; 12
              </h3>
              <p className="mt-2 text-sm text-white/85 leading-relaxed">
                Purwanchal Secondary Boarding School Pathshala College offers three NEB-affiliated +2
                streams in Management, Science, and Hotel Management with structured compulsory and
                specialized subjects.
              </p>
            </div>

            <Link
              href="/courses#plus-two"
              className="btn btn-sun shrink-0 !px-6 !py-3.5 !text-xs sm:!text-sm !font-bold self-start lg:self-center"
            >
              Explore +2 Programs &amp; Streams
            </Link>
          </div>

          {/* Compulsory Subjects Bar */}
          <div className="mt-7 rounded-lg border border-white/15 bg-brand-950/60 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sun-300">
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                <span>Compulsory NEB Subjects (All +2 Streams)</span>
              </div>
              <span className="text-[11px] text-white/80">Grades 11 &amp; 12 Core</span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {nebCompulsorySubjects.map((subject) => (
                <div
                  key={subject.name}
                  className="flex items-center justify-between gap-2 rounded-md border border-white/10 bg-white/5 px-3.5 py-2.5"
                >
                  <span className="text-xs font-semibold text-white">{subject.name}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-sun-300 shrink-0">
                    {subject.grades}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Stream-Wise Subjects */}
          <div className="mt-6 grid gap-4 md:grid-cols-3 border-t border-white/15 pt-6">
            {plusTwoStreams.map((stream) => {
              const Icon = stream.icon;
              return (
                <div
                  key={stream.name}
                  className="flex flex-col justify-between rounded-lg border border-white/15 bg-white/5 p-5 transition-colors hover:border-white/25 hover:bg-white/10"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex size-8 items-center justify-center rounded-md bg-sun-300 text-brand-950 shrink-0">
                          <Icon className="size-4" aria-hidden="true" />
                        </span>
                        <h4 className="font-serif text-lg font-bold text-sun-300">
                          +2 {stream.name}
                        </h4>
                      </div>
                      <span className="text-[11px] font-semibold text-white/80">NEB Nepal</span>
                    </div>

                    <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-white/80">
                      Stream &amp; Optional Subjects
                    </p>
                    <ul className="mt-2.5 space-y-2 text-xs text-white/90">
                      {stream.subjects.map((subject) => (
                        <li key={subject} className="flex items-start gap-2 leading-snug">
                          <Check className="size-3.5 text-sun-300 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{subject}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="mt-4 border-t border-white/10 pt-3 text-[11px] text-white/80 leading-relaxed">
                    {stream.outcome}
                  </p>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Undergraduate Program: BBA (TU Affiliated) */}
        <Reveal delay={0.25} y={20} className="mt-8 rounded-xl border border-line bg-slate-bg p-7 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-700">
                <GraduationCap className="size-4 shrink-0" aria-hidden="true" />
                <span>Tribhuvan University (TU) Affiliated</span>
                <span className="text-slate-300">·</span>
                <span>Undergraduate Management</span>
              </div>
              <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-bold text-ink leading-snug">
                Bachelor of Business Administration (BBA)
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                A 4-year, 8-semester management degree under Tribhuvan University designed to develop
                analytical leaders, finance and marketing specialists, and entrepreneurs in Eastern Nepal.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/courses#bba"
                className="btn btn-primary !px-5 !py-3 !text-xs sm:!text-sm !font-bold"
              >
                Explore BBA (TU) Details
              </Link>
              <Link
                href="/admissions#inquiry-form"
                className="btn btn-outline !px-5 !py-3 !text-xs sm:!text-sm !font-semibold"
              >
                BBA Admission Inquiry
              </Link>
            </div>
          </div>

          <div className="mt-7 grid gap-4 md:grid-cols-3 border-t border-line pt-6">
            {bbaHighlights.map((item) => (
              <div key={item.title} className="rounded-lg border border-line bg-white p-5">
                <h4 className="font-serif text-sm font-bold text-ink">{item.title}</h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
