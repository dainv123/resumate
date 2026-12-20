import type { QueryClient } from "@tanstack/react-query";
import {
  ANALYTICS_RANGE_KEY,
  parseAnalyticsRange,
} from "@/components/analytics-dash/analytics-derive";
import { weekRangeIso } from "@/components/today/today-derive";
import { analyticsApi } from "@/lib/analytics";
import { cvApi } from "@/lib/cv";
import { interviewPrepApi } from "@/lib/interview-prep";
import { jobApplicationsApi } from "@/lib/job-applications";
import { projectsApi } from "@/lib/projects";
import { usersApi } from "@/lib/users";
import { PRIMARY_NAV, SECONDARY_NAV } from "./nav-config";

const CVS_TODAY = {
  limit: 50,
  sortBy: "updatedAt" as const,
  sortOrder: "DESC" as const,
};
const CVS_JOBS = {
  limit: 100,
  sortBy: "updatedAt" as const,
  sortOrder: "DESC" as const,
};
const CVS_GRID = {
  page: 1,
  limit: 12,
  search: undefined as string | undefined,
  sortBy: "updatedAt" as const,
  sortOrder: "DESC" as const,
};

/** Warm React Query cache so tab switches render cached data instead of blocking on fetch. */
export function prefetchNavRoute(queryClient: QueryClient, href: string) {
  switch (href) {
    case "/dashboard": {
      const week = weekRangeIso();
      void queryClient.prefetchQuery({
        queryKey: ["cvs", "paginated", CVS_TODAY],
        queryFn: () => cvApi.getUserCvsPaginated(CVS_TODAY),
      });
      void queryClient.prefetchQuery({
        queryKey: ["projects"],
        queryFn: projectsApi.getUserProjects,
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-descriptions"],
        queryFn: () => cvApi.listJobDescriptions(),
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-applications", "today-week", week.from],
        queryFn: () =>
          jobApplicationsApi.list({
            from: week.from,
            to: week.to,
            limit: 50,
          }),
      });
      return;
    }
    case "/dashboard/jobs": {
      void queryClient.prefetchQuery({
        queryKey: ["cvs", "paginated", CVS_JOBS],
        queryFn: () => cvApi.getUserCvsPaginated(CVS_JOBS),
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-tailor-analyses"],
        queryFn: () => cvApi.getUserAnalyses(),
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-tailor-cover-letters"],
        queryFn: () => cvApi.getUserCoverLetters(),
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-descriptions"],
        queryFn: () => cvApi.listJobDescriptions(),
      });
      void queryClient.prefetchQuery({
        queryKey: ["job-applications"],
        queryFn: () => jobApplicationsApi.list({ limit: 200 }),
      });
      return;
    }
    case "/dashboard/cv": {
      void queryClient.prefetchQuery({
        queryKey: ["cvs", "paginated", CVS_GRID],
        queryFn: () => cvApi.getUserCvsPaginated(CVS_GRID),
      });
      return;
    }
    case "/dashboard/projects": {
      void queryClient.prefetchQuery({
        queryKey: ["projects"],
        queryFn: projectsApi.getUserProjects,
      });
      void queryClient.prefetchQuery({
        queryKey: ["cvs", "paginated", CVS_JOBS],
        queryFn: () => cvApi.getUserCvsPaginated(CVS_JOBS),
      });
      return;
    }
    case "/dashboard/interview-prep": {
      void queryClient.prefetchQuery({
        queryKey: ["cvs"],
        queryFn: cvApi.getUserCvs,
      });
      void queryClient.prefetchQuery({
        queryKey: ["interview-prep"],
        queryFn: interviewPrepApi.listPlans,
      });
      return;
    }
    case "/dashboard/analytics": {
      const range = parseAnalyticsRange(
        typeof window === "undefined"
          ? null
          : localStorage.getItem(ANALYTICS_RANGE_KEY)
      );
      void queryClient.prefetchQuery({
        queryKey: ["analytics", "applications-summary", range],
        queryFn: () => analyticsApi.getApplicationsSummary(range),
      });
      return;
    }
    case "/dashboard/settings": {
      void queryClient.prefetchQuery({
        queryKey: ["user-stats"],
        queryFn: usersApi.getStats,
      });
      return;
    }
    default:
      return;
  }
}

export function prefetchAllNavRoutes(queryClient: QueryClient) {
  for (const item of [...PRIMARY_NAV, ...SECONDARY_NAV]) {
    prefetchNavRoute(queryClient, item.href);
  }
}
