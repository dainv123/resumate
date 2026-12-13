"use client";

import type { CV } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Skeleton } from "@/components/ui/skeleton";
import CvGridCard from "./CvGridCard";

type CvsGridProps = {
  cvs: CV[];
  loading?: boolean;
  onRename: (cv: CV) => void;
  onDuplicate: (cvId: string) => void;
  onDelete: (cvId: string) => void;
  onExportPdf: (cvId: string) => void;
};

export default function CvsGrid({
  cvs,
  loading,
  onRename,
  onDuplicate,
  onDelete,
  onExportPdf,
}: CvsGridProps) {
  const { t } = useLanguage();

  if (loading) {
    return (
      <div
        className="grid grid-cols-1 gap-6 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3"
        aria-busy="true"
        aria-label={t("cvs.title")}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-md border border-border"
          >
            <Skeleton className="aspect-[16/10] w-full rounded-none" />
            <div className="space-y-2 p-4">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <div className="flex justify-between border-t border-border p-3">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-7 w-7" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
      {cvs.map((cv) => (
        <CvGridCard
          key={cv.id}
          cv={cv}
          onRename={onRename}
          onDuplicate={onDuplicate}
          onDelete={onDelete}
          onExportPdf={onExportPdf}
        />
      ))}
    </div>
  );
}
