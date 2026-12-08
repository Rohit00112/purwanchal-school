import Link from "next/link";
import { MapPin, Phone, Clock } from "lucide-react";
import { siteConfig } from "@/config/site";

export function CampusVisitCTA() {
  return (
    <section className="bg-cream py-10 sm:py-12">
      <div className="shell">
        <div className="rounded-lg bg-brand-900 p-6 sm:p-8 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <h2 className="text-[2rem] leading-[2.5rem] sm:text-[2.5rem] sm:leading-[3rem] font-bold text-white">
                Come walk the campus.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-6 text-white/85">
                Arrange a visit to see the classrooms, meet the school office and ask about admissions.
              </p>
              <Link href="/contact" className="btn btn-sun mt-6">
                Plan a campus visit
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-6">
              {[
                { icon: MapPin, label: "Find us", value: "Itahari-20, Tarahara, Sunsari" },
                { icon: Phone, label: "Call ahead", value: siteConfig.phone },
                { icon: Clock, label: "Office hours", value: `${siteConfig.officeHours.start} to ${siteConfig.officeHours.end}` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-lg border border-white/20 p-6">
                  <Icon className="size-5 text-sun-300" aria-hidden="true" />
                  <p className="mt-4 text-sm leading-5 font-semibold uppercase tracking-wide text-white/85">{label}</p>
                  <p className="mt-2 text-base leading-6 font-bold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
