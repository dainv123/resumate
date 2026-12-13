"use client";

import type { CompatibilityAnalysis } from "@/lib/cv";
import AnalysisDrawer, {
  type AnalysisPrimaryAction,
} from "@/components/analysis/AnalysisDrawer";

type WorkspaceAnalysisDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  analysis: CompatibilityAnalysis | null;
  jobTitle?: string;
  company?: string;
  primaryAction?: AnalysisPrimaryAction;
};

export default function WorkspaceAnalysisDrawer({
  open,
  onOpenChange,
  analysis,
  jobTitle,
  company,
  primaryAction,
}: WorkspaceAnalysisDrawerProps) {
  return (
    <AnalysisDrawer
      open={open}
      onOpenChange={onOpenChange}
      analysis={analysis}
      jobTitle={jobTitle}
      company={company}
      primaryAction={primaryAction}
    />
  );
}
