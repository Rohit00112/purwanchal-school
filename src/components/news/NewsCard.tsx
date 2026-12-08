import Image from "next/image";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { formatDateShort } from "@/lib/utils";

interface NewsCardProps {
  slug: string;
  title: string;
  excerpt?: string | null;
  categoryName?: string;
  publishedAt?: Date | null;
  isFeatured?: boolean;
  image?: string | null;
}

export function NewsCard({
  slug,
  title,
  excerpt,
  categoryName = "Notice",
  publishedAt,
  isFeatured = false,
  image,
}: NewsCardProps) {
  return (
    <article className="flex h-full flex-col rounded-lg border border-line bg-white">
      {image && (
        <Link
          href={`/news/${slug}`}
          className={`relative block overflow-hidden rounded-t-lg bg-brand-100 ${isFeatured ? "aspect-[16/9]" : "aspect-[16/10]"}`}
        >
          <Image
            src={image}
            alt=""
            fill
            sizes={isFeatured ? "(max-width: 768px) 100vw, 66vw" : "(max-width: 768px) 100vw, 33vw"}
            className="img-cover object-center"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex min-h-7 items-center rounded-md bg-brand-50 px-2.5 text-sm leading-5 font-semibold text-brand-800">
            {categoryName}
          </span>
          {publishedAt && (
            <span className="inline-flex min-h-7 items-center gap-1.5 text-sm leading-5 font-medium text-ink-soft">
              <CalendarDays aria-hidden="true" className="size-4" />
              {formatDateShort(publishedAt)}
            </span>
          )}
        </div>
        <h3 className="mt-4 text-xl leading-7 font-bold text-ink">
          <Link href={`/news/${slug}`} className="hover:underline">
            {title}
          </Link>
        </h3>
        {excerpt && <p className="mt-2 flex-1 text-base leading-6 text-ink-soft">{excerpt}</p>}
        <Link href={`/news/${slug}`} className="mt-4 inline-flex min-h-11 items-center text-base leading-6 font-semibold text-brand-700 hover:underline">
          Read notice
        </Link>
      </div>
    </article>
  );
}
