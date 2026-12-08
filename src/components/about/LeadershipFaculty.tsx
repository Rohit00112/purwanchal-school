import Link from "next/link";
import { GraduationCap, FlaskConical, Calculator, Languages, Palette, HeartPulse } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const departments = [
  { icon: GraduationCap, title: "Administration", text: "School leadership and day-to-day coordination." },
  { icon: Languages, title: "Languages", text: "English and Nepali literacy, expression and reading." },
  { icon: Calculator, title: "Mathematics", text: "Number sense, problem-solving and logic." },
  { icon: FlaskConical, title: "Science & IT", text: "Practical investigations and computer use." },
  { icon: Palette, title: "Arts & Humanities", text: "Social studies, creative arts and music." },
  { icon: HeartPulse, title: "Physical Education", text: "Fitness, teamwork and healthy habits." },
];

export function LeadershipFaculty() {
  return (
    <section id="team" className="scroll-mt-24 bg-white py-12 sm:py-16">
      <div className="shell">
        <SectionHeading
          title={<>The people behind <span className="text-brand-700">the teaching</span>.</>}
          description="Subject areas across the school's academic levels."
          action={
            <Link href="/contact" className="inline-flex min-h-11 items-center text-base leading-6 font-semibold text-brand-700 underline underline-offset-4">
              Meet us on campus
            </Link>
          }
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map(({ icon: Icon, title, text }) => (
            <div key={title} className="h-full rounded-lg border border-line bg-cream p-6">
              <span className="inline-flex size-10 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-lg leading-7 font-bold text-ink">{title}</h3>
              <p className="mt-2 text-base leading-6 text-ink-soft">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-lg bg-brand-900 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-2xl leading-8 font-bold text-white">Visit the campus</h3>
            <p className="mt-2 text-base leading-6 text-white/85">Arrange a visit to see the campus and speak with the school office.</p>
          </div>
          <Link href="/contact" className="btn btn-sun shrink-0">
            Plan a campus visit
          </Link>
        </div>
      </div>
    </section>
  );
}
