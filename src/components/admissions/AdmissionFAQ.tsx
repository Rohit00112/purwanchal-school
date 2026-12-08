"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/shared/SectionHeading";

const faqs = [
  { q: "When does the new academic session begin?", a: "The session begins in Baishakh (mid-April). Applications open around Chaitra (March to April). Grade 11 admissions follow the publication of SEE results." },
  { q: "Which +2 streams and college programs do you offer?", a: "Three NEB-affiliated +2 streams (Management, Science, and Hotel Management) as well as the 4-year Tribhuvan University (TU) BBS undergraduate program." },
  { q: "Is an entrance test required?", a: "Pre-primary admission is based on a friendly interaction. Grades 1 to 9 and 11 have short diagnostic assessments in English, Mathematics and Science to guide placement." },
  { q: "Do you provide school transportation?", a: "Yes. Our buses cover Itahari-20, Tarahara and surrounding neighbourhoods. Routes and pick-up points are confirmed at registration." },
  { q: "How will I track my child's progress?", a: "Through terminal report cards, parent-teacher meetings and our mobile portal, which delivers attendance, routines and homework updates to your phone." },
  { q: "Are scholarships available?", a: "Yes. Concessions for board toppers, SEE high achievers, talented athletes and students eligible under municipal scholarship guidelines." },
];

export function AdmissionFAQ() {
  const [open, setOpen] = React.useState<number | null>(0);

  return (
    <section className="bg-slate-bg py-10 sm:py-12 lg:py-16">
      <div className="shell max-w-4xl">
        <SectionHeading
          align="center"
          title={<>Questions? We&apos;ve got <span className="text-brand-700">answers</span>.</>}
          description="The things parents ask us most often about admissions and campus life."
        />

        <div className="mt-8 space-y-4">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div key={faq.q} className={cn("rounded-lg border bg-white", isOpen ? "border-brand-300" : "border-line")}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-6 py-4 text-left"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${i}`}
                >
                  <span className="text-base sm:text-lg leading-7 font-bold text-ink">{faq.q}</span>
                  <span className={cn("inline-flex size-8 shrink-0 items-center justify-center rounded-full transition-transform", isOpen ? "rotate-45 bg-brand-700 text-white" : "bg-brand-50 text-brand-700")}>
                    <Plus className="size-4" aria-hidden="true" />
                  </span>
                </button>
                <div
                  id={`faq-answer-${i}`}
                  hidden={!isOpen}
                  className="border-t border-line px-6 py-4 text-base leading-6 text-ink-soft"
                >
                  {faq.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
