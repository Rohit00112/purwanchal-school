import { FileText, ClipboardCheck, Award, Users, CheckCircle2 } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const steps = [
  {
    n: "01",
    icon: FileText,
    title: "Enquire & Explore",
    subtitle: "Initial Inquiry",
    text: "Submit an online inquiry form, call the office, or visit our Tarahara campus to collect an informational prospectus.",
  },
  {
    n: "02",
    icon: ClipboardCheck,
    title: "Submit Documents",
    subtitle: "Application Intake",
    text: "Submit the registration form along with birth registration certificate, previous school grade sheets, and photographs.",
  },
  {
    n: "03",
    icon: Award,
    title: "Placement Assessment",
    subtitle: "Diagnostic Check",
    text: "A friendly, age-appropriate assessment in English, Mathematics, and Nepali to evaluate your child's placement level.",
  },
  {
    n: "04",
    icon: Users,
    title: "Family Consultation",
    subtitle: "Academic Dialogue",
    text: "Meet with academic coordinators to discuss learning goals, stream options for +2 or BBS, transport routes, and school values.",
  },
  {
    n: "05",
    icon: CheckCircle2,
    title: "Enrollment & Welcome",
    subtitle: "Admission Finalized",
    text: "Complete admission formalities, receive the academic calendar and booklist, and join the Purwanchal school community.",
  },
];

export function AdmissionProcess() {
  return (
    <section className="bg-white py-10 sm:py-12 lg:py-16 border-b border-line overflow-hidden">
      <div className="shell">
        <SectionHeading
          badge="Admissions Roadmap"
          title="A Structured, Transparent Five-Step Process"
          description="From your first inquiry to your child's first day of classes, our administration provides clear and supportive guidance at every step."
        />

        <StaggerContainer
          className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          staggerDelay={0.06}
        >
          {steps.map(({ n, icon: Icon, title, subtitle, text }) => (
            <StaggerItem key={n}>
              <div className="card-interactive group flex h-full flex-col rounded-xl border border-line bg-slate-bg p-6 transition-all duration-200 hover:border-brand-700 hover:bg-white hover:shadow-md">
                <div className="flex items-center justify-between pb-4 border-b border-line">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl leading-8 font-bold text-brand-700">
                      {n}
                    </span>
                    <span className="text-sm leading-5 font-semibold uppercase tracking-wide text-ink-faint">
                      Step
                    </span>
                  </div>

                  <div className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-700 group-hover:bg-brand-700 group-hover:text-white transition-colors duration-200">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                </div>

                <p className="mt-4 text-sm leading-5 font-semibold uppercase tracking-wide text-sun-600">
                  {subtitle}
                </p>

                <h3 className="mt-2 text-xl leading-7 font-bold text-ink group-hover:text-brand-700 transition-colors">
                  {title}
                </h3>

                <p className="mt-2 text-base leading-6 text-ink-soft">
                  {text}
                </p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
