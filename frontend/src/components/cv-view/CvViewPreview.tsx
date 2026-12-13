"use client";

import { Suspense, lazy } from "react";
import type { CV } from "@/lib/cv";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import CvViewEmpty from "./CvViewEmpty";
import { hasParsedPreview } from "./cv-view-derive";

const CVDisplay = lazy(() => import("@/components/cv/CVDisplay"));

function PreviewSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6" aria-hidden>
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </CardContent>
    </Card>
  );
}

type CvViewPreviewProps = {
  cv: CV;
};

export default function CvViewPreview({ cv }: CvViewPreviewProps) {
  if (!hasParsedPreview(cv)) {
    return <CvViewEmpty cvId={cv.id} />;
  }

  return (
    <Card className="overflow-hidden">
      <CardContent className="p-0">
        <Suspense fallback={<PreviewSkeleton />}>
          <CVDisplay
            cv={cv}
            showActions={false}
            mode="full"
            className="border-0 bg-transparent shadow-none"
          />
        </Suspense>
      </CardContent>
    </Card>
  );
}

export { PreviewSkeleton };
