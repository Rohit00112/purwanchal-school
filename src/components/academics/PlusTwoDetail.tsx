import Link from "next/link";
import { Atom, BriefcaseBusiness, UtensilsCrossed } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";

const streams = [
  {
    icon: BriefcaseBusiness,
    title: "Management",
    text: "Business, commerce and accounting foundations.",
    subjects: [
      "Compulsory English & Nepali",
      "Accountancy",
      "Economics",
      "Business Studies",
      "Business Mathematics & Marketing",
    ],
  },
  {
    icon: Atom,
    title: "Science",
    text: "Physical and biological sciences for engineering, medical, and IT pathways.",
    subjects: [
      "Compulsory English & Nepali",
      "Physics",
      "Chemistry",
      "Mathematics",
      "Biology / Computer Science (Optional)",
    ],
  },
  {
    icon: UtensilsCrossed,
    title: "Hotel Management",
    text: "Hospitality operations, culinary service, tourism, and management fundamentals.",
    subjects: [
      "Compulsory English & Nepali",
      "Hotel Management (Front Office, F&B & Housekeeping)",
      "Accountancy",
      "Economics",
      "Business Studies / Tourism & Hospitality",
    ],
  },
];

export function PlusTwoDetail() {
  return (
    <section id="plus-two" className="scroll-mt-24 bg-white py-12 sm:py-16">
      <div className="shell">
        <SectionHeading
          title={<>Find your direction with <span className="text-brand-700">+2</span>.</>}
          description="Three NEB-affiliated +2 streams: Management, Science, and Hotel Management."
        />

        <div className="mt-8 grid gap-6 lg:grid-cols-3">
          {streams.map(({ icon: Icon, title, text, subjects }) => (
            <div key={title} className="flex h-full flex-col rounded-lg border border-line bg-white">
              <div className="rounded-t-lg bg-brand-900 p-6 text-white">
                <span className="inline-flex size-12 items-center justify-center rounded-lg bg-sun-300 text-brand-950">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-2xl leading-8 font-bold">{title}</h3>
                <p className="mt-2 text-base leading-6 text-white/85">{text}</p>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-sm leading-5 font-semibold uppercase tracking-wide text-brand-700">NEB Subjects</p>
                <ul className="mt-4 space-y-2">
                  {subjects.map((subject) => (
                    <li key={subject} className="flex items-start gap-2 text-base leading-6 text-ink-soft">
                      <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-sun-400" aria-hidden="true" /> {subject}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-6 rounded-lg bg-brand-900 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h3 className="text-2xl leading-8 font-bold text-white">Ask about +2 admissions</h3>
            <p className="mt-2 text-base leading-6 text-white/85">Use the enquiry form to ask about streams, subjects and intake.</p>
          </div>
          <Link href="/admissions#inquiry-form" className="btn btn-sun shrink-0">
            Admission enquiry form
          </Link>
        </div>
      </div>
    </section>
  );
}
