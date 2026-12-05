"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  ZoomIn,
  ZoomOut,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { images } from "@/config/images";
import { siteConfig } from "@/config/site";
import { SectionHeading } from "@/components/shared/SectionHeading";

interface TourStop {
  id: string;
  step: string;
  title: string;
  zone: string;
  image: string;
  alt: string;
  summary: string;
  highlights: string[];
}

const TOUR_STOPS: TourStop[] = [
  {
    id: "main-campus",
    step: "01",
    title: "Main Academic Campus & Courtyard",
    zone: "Itahari-20, Tarahara",
    image: images.campusWide,
    alt: "Illustrative photograph of school campus buildings and courtyard",
    summary:
      "Central campus block housing administrative offices, assembly grounds, and dedicated wings from Early Childhood through Bachelor's (BBA).",
    highlights: [
      "Reception & parent consultation desk",
      "Assembly courtyard for daily prayers and ceremonies",
      "Separated wings for Pre-Primary, School, +2, and BBA",
    ],
  },
  {
    id: "classrooms",
    step: "02",
    title: "Interactive Classrooms & Lecture Halls",
    zone: "Academic Block",
    image: images.heroClassroom,
    alt: "Illustrative photograph of a bright classroom learning environment",
    summary:
      "Well-ventilated classrooms and seminar halls designed for interactive instruction across ECD, SEE, NEB +2, and Tribhuvan University BBA classes.",
    highlights: [
      "Structured seating for focused classroom discussion",
      "Dedicated +2 Science, Management, and BBA lecture rooms",
      "Visual presentation support for case studies and seminars",
    ],
  },
  {
    id: "science-lab",
    step: "03",
    title: "Physics, Chemistry & Biology Laboratories",
    zone: "Science Wing",
    image: images.scienceLab,
    alt: "Illustrative photograph of a school science laboratory",
    summary:
      "Practical demonstration and experimentation labs supporting secondary SEE science curricula and +2 Science practical evaluations.",
    highlights: [
      "Supervised physics, chemistry, and biology practical stations",
      "Apparatus aligned with NEB Grade 11 and 12 lab requirements",
      "Safety procedures guided by subject instructors",
    ],
  },
  {
    id: "computer-lab",
    step: "04",
    title: "Computer & IT Laboratory",
    zone: "Technology Wing",
    image: images.computerLab,
    alt: "Illustrative photograph of a networked computer laboratory",
    summary:
      "Workstations supporting practical ICT literacy, +2 Science computer electives, and BBA business information systems coursework.",
    highlights: [
      "Individual workstation access during scheduled practicals",
      "Programming, spreadsheet modeling, and database exercises",
      "Guided supervision by IT instructors",
    ],
  },
  {
    id: "library",
    step: "05",
    title: "Library & Reference Reading Room",
    zone: "Resource Center",
    image: images.library,
    alt: "Illustrative photograph of a quiet library and study tables",
    summary:
      "Quiet reading and reference space stocked with school textbooks, NEB +2 reference guides, and TU BBA management literature.",
    highlights: [
      "Reference section for SEE, +2, and BBA exam preparation",
      "Quiet individual reading desks",
      "Guided borrowing arrangements through the school librarian",
    ],
  },
  {
    id: "sports-grounds",
    step: "06",
    title: "Sports Grounds & Athletics Area",
    zone: "Campus Grounds",
    image: images.sports,
    alt: "Illustrative photograph of an outdoor sports field",
    summary:
      "Outdoor playfields for football, volleyball, athletics, and inter-house sports meets throughout the academic year.",
    highlights: [
      "Scheduled physical education periods across grade levels",
      "Annual inter-house sports week and track events",
      "Separate supervised play areas for younger learners",
    ],
  },
  {
    id: "transport",
    step: "07",
    title: "Campus Transport & Connectivity",
    zone: "Tarahara & Sunsari Routes",
    image: images.bus,
    alt: "Illustrative photograph of school transportation buses",
    summary:
      "Dedicated school transportation serving Itahari-20, Tarahara, and surrounding routes across Sunsari during morning and afternoon shifts.",
    highlights: [
      "Morning and afternoon route coverage across local junctions",
      "Coordinated pick-up timings confirmed during admission",
      "Direct transport desk support at the campus office",
    ],
  },
];

export function CampusTourViewer() {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [zoomed, setZoomed] = React.useState(false);

  const activeStop = TOUR_STOPS[activeIndex];

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + TOUR_STOPS.length) % TOUR_STOPS.length);
  }, []);

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % TOUR_STOPS.length);
  }, []);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section className="bg-cream py-16 sm:py-20 lg:py-24">
      <div className="shell">
        <SectionHeading
          badge="Interactive Campus Walkthrough"
          title={
            <>
              Explore our{" "}
              <span className="font-editorial italic font-medium text-brand-600">
                Tarahara campus
              </span>
              .
            </>
          }
          description="Step through seven campus zones from classrooms and laboratories to sports grounds. Use the stop buttons or left/right arrow keys to navigate."
        />

        {/* Stop Selector Bar */}
        <div
          className="mt-10 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Campus virtual tour stops"
        >
          {TOUR_STOPS.map((stop, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={stop.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="virtual-tour-stage"
                onClick={() => setActiveIndex(idx)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors",
                  selected
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-line bg-white text-ink-soft hover:border-brand-400 hover:text-brand-700"
                )}
              >
                <span
                  className={cn(
                    "font-mono text-[11px]",
                    selected ? "text-sun-300" : "text-brand-700"
                  )}
                >
                  {stop.step}
                </span>
                <span>{stop.title.split(" & ")[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Main Interactive Viewport & Details */}
        <div
          id="virtual-tour-stage"
          role="tabpanel"
          tabIndex={0}
          onKeyDown={handleStageKeyDown}
          aria-label={`Viewing stop ${activeStop.step}: ${activeStop.title}`}
          className="mt-6 grid gap-6 rounded-xl border border-line bg-white p-4 sm:p-6 lg:grid-cols-12"
        >
          {/* Left: Interactive Visual Stage */}
          <div className="lg:col-span-8 space-y-3">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-brand-950">
              <Image
                src={activeStop.image}
                alt={activeStop.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                className={cn(
                  "object-cover object-center transition-transform duration-500",
                  zoomed ? "scale-125" : "scale-100"
                )}
              />

              {/* Top Overlay Indicators */}
              <div className="absolute inset-x-4 top-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded bg-brand-950/85 px-3 py-1.5 text-xs font-bold text-white">
                  <Compass className="size-3.5 text-sun-300" aria-hidden="true" />
                  <span>
                    Stop {activeStop.step} of 0{TOUR_STOPS.length} · {activeStop.zone}
                  </span>
                </span>

                <button
                  type="button"
                  onClick={() => setZoomed((prev) => !prev)}
                  aria-pressed={zoomed}
                  aria-label={zoomed ? "Reset view zoom" : "Zoom in on campus view"}
                  className="inline-flex min-h-10 items-center gap-1.5 rounded bg-white/95 px-3 py-1.5 text-xs font-bold text-ink hover:bg-white"
                >
                  {zoomed ? (
                    <>
                      <ZoomOut className="size-3.5" aria-hidden="true" />
                      <span>Reset View</span>
                    </>
                  ) : (
                    <>
                      <ZoomIn className="size-3.5" aria-hidden="true" />
                      <span>Inspect View</span>
                    </>
                  )}
                </button>
              </div>

              {/* Bottom Navigation Controls */}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous tour stop"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-950/85 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-950"
                >
                  <ChevronLeft className="size-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>

                <span className="rounded bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink">
                  Illustrative photograph
                </span>

                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next tour stop"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-brand-950/85 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-950"
                >
                  <span>Next</span>
                  <ChevronRight className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Thumbnail Strip */}
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {TOUR_STOPS.map((stop, idx) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Jump to stop ${stop.step}: ${stop.title}`}
                  className={cn(
                    "relative aspect-[16/10] overflow-hidden rounded-md border-2 transition-all",
                    idx === activeIndex
                      ? "border-brand-700 ring-2 ring-brand-700/30"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <Image
                    src={stop.image}
                    alt=""
                    fill
                    sizes="140px"
                    className="object-cover"
                  />
                  <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {stop.step}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Stop Description & Visit Info */}
          <div className="flex flex-col justify-between rounded-lg border border-line bg-slate-bg p-6 lg:col-span-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                <MapPin className="size-3.5" aria-hidden="true" />
                {activeStop.zone}
              </span>

              <h3 className="mt-4 font-serif text-xl font-bold text-ink">
                {activeStop.title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                {activeStop.summary}
              </p>

              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                  Zone Highlights
                </p>
                <ul className="mt-3 space-y-2 text-xs text-ink-soft">
                  {activeStop.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 leading-relaxed">
                      <span
                        className="mt-1.5 size-1.5 shrink-0 rounded-full bg-sun-400"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-line pt-5">
              <p className="text-xs text-ink-soft">
                Want to tour the campus in person? Visit us during office hours ({siteConfig.officeHours.days}, {siteConfig.officeHours.start} to {siteConfig.officeHours.end}).
              </p>
              <div className="flex flex-col gap-2">
                <Link href="/contact" className="btn btn-primary w-full !text-xs">
                  Schedule an In-Person Visit
                </Link>
                <a
                  href={`tel:${siteConfig.phone}`}
                  className="btn btn-outline w-full !text-xs"
                >
                  <Phone className="size-3.5" aria-hidden="true" />
                  <span>Call {siteConfig.phone}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
