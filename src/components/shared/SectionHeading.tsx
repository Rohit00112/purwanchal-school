import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  badge?: ReactNode;
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  light?: boolean;
  className?: string;
  action?: ReactNode;
  children?: ReactNode;
}

export function SectionHeading({
  badge,
  title,
  description,
  align = "left",
  light = false,
  className,
  action,
  children,
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        centered && "md:flex-col md:items-center md:text-center",
        className
      )}
    >
      <Reveal className={cn("max-w-3xl", centered && "mx-auto")}>
        {badge && (
          <p
            className={cn(
              "mb-2 text-sm font-semibold uppercase tracking-wide",
              light ? "text-sun-300" : "text-brand-700"
            )}
          >
            {badge}
          </p>
        )}
        <h2
          className={cn(
            "text-[2rem] leading-[2.5rem] sm:text-[2.5rem] sm:leading-[3rem] font-bold tracking-tight",
            light ? "text-white" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-4 text-base leading-6",
              light ? "text-white/85" : "text-slate-600"
            )}
          >
            {description}
          </p>
        )}
        {children}
      </Reveal>

      {action && <Reveal className="shrink-0">{action}</Reveal>}
    </div>
  );
}
