"use client";

import Link from "next/link";
import { Briefcase, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

type PrepJdCvLinksProps = {
  jdTitle?: string | null;
  jdId?: string | null;
  company?: string | null;
  cvName?: string | null;
  cvId?: string | null;
  className?: string;
  /** Stacked rows (default) or inline wrap. */
  layout?: "stack" | "inline";
};

function MetaLink({
  href,
  icon: Icon,
  label,
}: {
  href?: string | null;
  icon: typeof Briefcase;
  label: string;
}) {
  const body = (
    <>
      <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 break-all">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex max-w-full items-center gap-1.5 text-body-sm font-medium text-foreground underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        title={label}
      >
        {body}
      </Link>
    );
  }

  return (
    <span
      className="inline-flex max-w-full items-center gap-1.5 text-body-sm text-muted-foreground"
      title={label}
    >
      {body}
    </span>
  );
}

/**
 * Shared JD + CV meta: icon · name as link (no "CV:" prefix).
 */
export default function PrepJdCvLinks({
  jdTitle,
  jdId,
  company,
  cvName,
  cvId,
  className,
  layout = "stack",
}: PrepJdCvLinksProps) {
  const jdLabel = [jdTitle?.trim(), company?.trim()].filter(Boolean).join(" · ");
  const jdHref = jdId
    ? `/dashboard/job-tailor?jobDescriptionId=${jdId}`
    : undefined;
  const cvHref = cvId ? `/dashboard/cv/${cvId}` : undefined;

  if (!jdLabel && !cvName) return null;

  return (
    <div
      className={cn(
        layout === "inline"
          ? "flex flex-wrap items-center gap-x-3 gap-y-1"
          : "flex flex-col gap-1",
        className
      )}
    >
      {jdLabel ? (
        <MetaLink href={jdHref} icon={Briefcase} label={jdLabel} />
      ) : null}
      {cvName ? (
        <MetaLink href={cvHref} icon={FileText} label={cvName} />
      ) : null}
    </div>
  );
}
