"use client";

import * as React from "react";
import Image from "next/image";
import { Award, ChevronLeft, ChevronRight, Expand, GraduationCap, Medal, Sparkles, Trophy, X } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { images } from "@/config/images";
import { cn } from "@/lib/utils";

export interface AchievementShowcaseItem {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  year: number | null;
  imageUrl: string | null;
}

interface DisplayAchievement extends AchievementShowcaseItem {
  badgeLabel: string;
  isIllustrative?: boolean;
}

const DEFAULT_MILESTONES: DisplayAchievement[] = [
  {
    id: "milestone-estd-1994",
    title: "Founding of Purwanchal in Itahari-20, Tarahara",
    category: "Institutional",
    year: 1994,
    badgeLabel: "1994 AD / 2051 BS",
    imageUrl: images.campusWide,
    isIllustrative: true,
    description:
      "Established in 1994 AD (2051 BS) to bring structured English-medium schooling, discipline, and academic care to families across Tarahara and Sunsari.",
  },
  {
    id: "milestone-see-board",
    title: "Secondary Education (SEE) Board Preparation Track",
    category: "Academic",
    year: null,
    badgeLabel: "Grades 9 & 10 (SEE)",
    imageUrl: images.study,
    isIllustrative: true,
    description:
      "Targeted SEE readiness built through weekly mock examinations, supervised science practicals, remedial doubt clinics, and individualized faculty mentoring.",
  },
  {
    id: "milestone-plus-two-neb",
    title: "NEB Affiliated +2 Programs in Three Streams",
    category: "Academic",
    year: null,
    badgeLabel: "Higher Secondary (+2)",
    imageUrl: images.scienceLab,
    isIllustrative: true,
    description:
      "Expanded Higher Secondary education under the National Examination Board across Management, Science, and Hotel Management with practical lab instruction.",
  },
  {
    id: "milestone-bbs-tu",
    title: "Tribhuvan University BBS Undergraduate Wing",
    category: "Academic",
    year: null,
    badgeLabel: "4-Year TU Program",
    imageUrl: images.graduation,
    isIllustrative: true,
    description:
      "Continuing the educational pathway from Nursery through college via the 4-year annual Bachelor of Business Studies (BBS) under TU Faculty of Management.",
  },
  {
    id: "milestone-sports-week",
    title: "Annual Inter-House Athletics & Sports Week",
    category: "Sports",
    year: null,
    badgeLabel: "Campus Athletics",
    imageUrl: images.athletics,
    isIllustrative: true,
    description:
      "Organized athletics heats, football, volleyball, and inter-house championships encouraging teamwork, discipline, and physical fitness across grades.",
  },
  {
    id: "milestone-cultural-exhibitions",
    title: "Science, IT Exhibitions & Cultural Showcase",
    category: "Co-Curricular",
    year: null,
    badgeLabel: "Student Showcase",
    imageUrl: images.culture,
    isIllustrative: true,
    description:
      "Student-led science demonstrations, ICT lab projects, debate sessions, and cultural programs celebrating Nepali heritage and practical creativity.",
  },
];

function getCategoryIcon(category?: string | null) {
  const normalized = (category || "").toLowerCase();
  if (normalized.includes("sport")) return Trophy;
  if (normalized.includes("academic")) return GraduationCap;
  if (normalized.includes("co-curricular") || normalized.includes("cultural")) return Sparkles;
  if (normalized.includes("institutional")) return Award;
  return Medal;
}

export function AchievementsShowcase({
  achievements,
}: {
  achievements: AchievementShowcaseItem[];
}) {
  const usingLiveRecords = achievements.length > 0;

  const displayItems: DisplayAchievement[] = React.useMemo(() => {
    if (usingLiveRecords) {
      return achievements.map((item) => ({
        ...item,
        category: item.category || "Academic",
        badgeLabel: item.year ? `${item.year} AD` : "School Record",
        isIllustrative: false,
      }));
    }
    return DEFAULT_MILESTONES;
  }, [achievements, usingLiveRecords]);

  const categories = React.useMemo(() => {
    const unique = Array.from(
      new Set(displayItems.map((item) => item.category || "Academic"))
    );
    return ["All", ...unique];
  }, [displayItems]);

  const [selectedCategory, setSelectedCategory] = React.useState("All");
  const [active, setActive] = React.useState<DisplayAchievement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = React.useRef(false);

  const activeCategory = categories.includes(selectedCategory) ? selectedCategory : "All";

  const filtered = React.useMemo(
    () =>
      activeCategory === "All"
        ? displayItems
        : displayItems.filter((item) => (item.category || "Academic") === activeCategory),
    [displayItems, activeCategory]
  );

  const imageItems = React.useMemo(
    () => filtered.filter((item) => Boolean(item.imageUrl)),
    [filtered]
  );

  const activeImageIndex = active
    ? imageItems.findIndex((item) => item.id === active.id)
    : -1;

  const move = React.useCallback(
    (direction: -1 | 1) => {
      if (activeImageIndex < 0 || imageItems.length === 0) return;
      const next =
        imageItems[(activeImageIndex + direction + imageItems.length) % imageItems.length];
      setActive(next);
    },
    [activeImageIndex, imageItems]
  );

  const openPreview = (item: DisplayAchievement, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setActive(item);
  };

  React.useEffect(() => {
    if (active) {
      if (!wasOpenRef.current) {
        wasOpenRef.current = true;
        closeRef.current?.focus();
      }
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [active]);

  React.useEffect(() => {
    if (!active) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setActive(null);
        return;
      }
      if (event.key === "ArrowLeft" && imageItems.length > 1 && activeImageIndex >= 0) {
        event.preventDefault();
        move(-1);
        return;
      }
      if (event.key === "ArrowRight" && imageItems.length > 1 && activeImageIndex >= 0) {
        event.preventDefault();
        move(1);
        return;
      }
      if (event.key !== "Tab") return;

      const container = dialogRef.current;
      if (!container) return;
      const focusable = Array.from(
        container.querySelectorAll<HTMLElement>(
          'button, [href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute("disabled"));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active, activeImageIndex, imageItems.length, move]);

  return (
    <section
      id="achievements"
      className="scroll-mt-24 border-t border-b border-line bg-slate-bg py-16 sm:py-20 lg:py-24"
    >
      <div className="shell">
        <SectionHeading
          badge={usingLiveRecords ? "Published Honors & Recognition" : "Institutional Record"}
          title={
            <>
              Achievements &amp;{" "}
              <span className="font-editorial italic font-medium text-brand-600">
                Milestones
              </span>
              .
            </>
          }
          description={
            usingLiveRecords
              ? "Recognitions, academic milestones, sports honors, and student accomplishments published by Purwanchal Secondary Boarding School Pathshala College."
              : "Academic programs, institutional milestones, athletics events, and co-curricular showcases at Purwanchal Secondary Boarding School Pathshala College since 1994."
          }
        />

        {/* Category Filter Tabs */}
        {categories.length > 2 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={activeCategory === cat}
                className={cn(
                  "min-h-11 rounded-lg border px-4 py-2 text-sm font-bold transition-colors",
                  activeCategory === cat
                    ? "border-brand-700 bg-brand-700 text-white"
                    : "border-line bg-white text-ink-soft hover:border-brand-300"
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Achievement Showcase Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const Icon = getCategoryIcon(item.category);
            return (
              <article
                key={item.id}
                className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-xs transition-colors hover:border-brand-400"
              >
                {item.imageUrl ? (
                  <button
                    type="button"
                    onClick={(event) => openPreview(item, event.currentTarget)}
                    className="group relative aspect-[16/10] w-full overflow-hidden bg-brand-950 text-left"
                    aria-label={`View achievement photo: ${item.title}`}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="img-cover object-center transition-transform duration-300 group-hover:scale-105"
                      unoptimized={
                        item.imageUrl.startsWith("http") &&
                        !item.imageUrl.includes("images.unsplash.com")
                      }
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded bg-brand-950/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-sun-300">
                      <Icon className="size-3.5" aria-hidden="true" />
                      {item.badgeLabel}
                    </span>
                    <span className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded bg-white/95 text-brand-900 shadow-xs">
                      <Expand className="size-4" aria-hidden="true" />
                    </span>
                  </button>
                ) : (
                  <div className="flex items-center justify-between border-b border-line bg-brand-900 px-5 py-4 text-white">
                    <span className="inline-flex size-10 items-center justify-center rounded-lg bg-sun-300 text-brand-950">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="rounded bg-white/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-sun-300">
                      {item.badgeLabel}
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-brand-50 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-brand-700">
                      {item.category || "Academic"}
                    </span>
                    {item.isIllustrative && (
                      <span className="text-[11px] font-medium text-ink-faint">
                        Illustrative photography
                      </span>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-lg font-bold leading-snug text-ink">
                    {item.title}
                  </h3>

                  {item.description && (
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                      {item.description}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {!usingLiveRecords && (
          <p className="mt-6 text-xs text-ink-faint">
            Note: Representative institutional milestones are displayed above. Specific award citations and student honors published through the school office will appear here automatically.
          </p>
        )}
      </div>

      {/* Achievement Photo Lightbox */}
      {active && active.imageUrl && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`Achievement detail: ${active.title}`}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-brand-950/95 p-4 sm:p-8"
          onClick={() => setActive(null)}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setActive(null);
            }}
            className="absolute right-5 top-5 z-10 inline-flex size-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
            aria-label="Close achievement preview"
          >
            <X className="size-5" aria-hidden="true" />
          </button>

          {imageItems.length > 1 && activeImageIndex >= 0 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  move(-1);
                }}
                className="absolute left-3 z-10 inline-flex size-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 sm:left-6"
                aria-label="Previous achievement"
              >
                <ChevronLeft className="size-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  move(1);
                }}
                className="absolute right-3 z-10 inline-flex size-11 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 sm:right-6"
                aria-label="Next achievement"
              >
                <ChevronRight className="size-6" aria-hidden="true" />
              </button>
            </>
          )}

          <figure
            className="relative z-[1] w-full max-w-4xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg bg-brand-900">
              <Image
                src={active.imageUrl}
                alt={active.title}
                fill
                sizes="90vw"
                className="img-cover object-contain"
                unoptimized={
                  active.imageUrl.startsWith("http") &&
                  !active.imageUrl.includes("images.unsplash.com")
                }
              />
            </div>
            <figcaption className="mt-4 flex flex-wrap items-start justify-between gap-4 text-white">
              <div className="max-w-2xl">
                <span className="inline-block rounded bg-white/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-sun-300">
                  {active.category || "Academic"} · {active.badgeLabel}
                </span>
                <p className="mt-2 text-base font-extrabold sm:text-lg">{active.title}</p>
                {active.description && (
                  <p className="mt-1 text-sm text-white/85 leading-relaxed">
                    {active.description}
                  </p>
                )}
              </div>
              {activeImageIndex >= 0 && (
                <span className="text-sm font-semibold text-sun-300">
                  {activeImageIndex + 1} / {imageItems.length}
                </span>
              )}
            </figcaption>
          </figure>
        </div>
      )}
    </section>
  );
}
