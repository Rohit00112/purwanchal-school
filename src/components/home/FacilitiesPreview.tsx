import Image from "next/image";
import Link from "next/link";
import { 
  Microscope, 
  Monitor, 
  BookOpen, 
  Dumbbell, 
  BusFront, 
  GraduationCap, 
  ArrowRight 
} from "lucide-react";
import { images } from "@/config/images";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { StaggerContainer, StaggerItem } from "@/components/shared/Reveal";

const facilities = [
  {
    title: "Science Laboratory",
    desc: "Equipped for practical experiments in physics, chemistry, and biology with standard safety apparatus.",
    image: images.scienceLab,
    icon: Microscope,
  },
  {
    title: "Computer Laboratory",
    desc: "Networked computer terminals providing digital literacy, typing, office tools, and programming practice.",
    image: images.computerLab,
    icon: Monitor,
  },
  {
    title: "Comprehensive Library",
    desc: "Diverse collection of reference books, encyclopedias, literature, and quiet individual study cubicles.",
    image: images.library,
    icon: BookOpen,
  },
  {
    title: "Sports & Athletics Ground",
    desc: "Spacious outdoor grounds for football, volleyball, badminton, morning drill, and annual athletic meets.",
    image: images.sports,
    icon: Dumbbell,
  },
  {
    title: "Safe Transport Fleet",
    desc: "Dedicated school buses managed by experienced drivers covering designated routes in Tarahara and Itahari.",
    image: images.bus,
    icon: BusFront,
  },
  {
    title: "Ergonomic Classrooms",
    desc: "Bright, airy learning spaces with quality benching, blackboard/whiteboard fixtures, and focused acoustics.",
    image: images.heroStudents,
    icon: GraduationCap,
  },
];

export function FacilitiesPreview() {
  return (
    <section className="bg-white py-12 sm:py-16 border-b border-line overflow-hidden">
      <div className="shell">
        <SectionHeading
          badge="Campus Environment"
          title="Infrastructure Designed for Safe & Active Learning"
          description="A supportive school environment where academic study, scientific exploration, and physical health are supported by modern campus facilities."
          action={
            <Link href="/facilities" className="btn btn-outline group">
              View All Facilities
              <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          }
        />

        <StaggerContainer className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" staggerDelay={0.07}>
          {facilities.map((fac) => {
            const Icon = fac.icon;
            return (
              <StaggerItem key={fac.title}>
                <div className="card-interactive group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-xs hover:border-brand-700">
                  {/* Photo frame with smooth zoom */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-brand-900">
                    <Image
                      src={fac.image}
                      alt={fac.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                    
                    {/* Icon */}
                    <div className="absolute bottom-4 left-4 flex size-10 items-center justify-center rounded-lg bg-white text-brand-700 shadow-md">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="text-xl leading-7 font-bold text-ink group-hover:text-brand-700 transition-colors">
                        {fac.title}
                      </h3>
                      <p className="mt-2 text-base leading-6 text-ink-soft">
                        {fac.desc}
                      </p>
                    </div>

                    <Link
                      href="/facilities"
                      className="mt-4 inline-flex min-h-11 items-center text-base leading-6 font-semibold text-brand-700 hover:underline"
                    >
                      View facility details →
                    </Link>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
