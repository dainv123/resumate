"use client";

import { Loader2, X } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export type ProcessingKind = "tailor" | "analyze" | "cover-letter";

type WorkspaceProcessingCornerProps = {
  open: boolean;
  kind: ProcessingKind;
  onDismiss: () => void;
};

const KIND_KEY: Record<ProcessingKind, string> = {
  tailor: "workspace.processing.tailor",
  analyze: "workspace.processing.analyze",
  "cover-letter": "workspace.processing.coverLetter",
};

export default function WorkspaceProcessingCorner({
  open,
  kind,
  onDismiss,
}: WorkspaceProcessingCornerProps) {
  const { t } = useLanguage();

  if (!open) return null;

  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 max-w-sm"
      aria-live="polite"
    >
      <div
        className={cn(
          "pointer-events-auto flex items-start gap-3 rounded-md border border-border bg-card p-3 text-card-foreground shadow-md"
        )}
        role="status"
      >
        <Loader2
          className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-foreground"
          aria-hidden
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <p className="text-body-sm font-medium text-foreground">
            {t(KIND_KEY[kind])}
          </p>
          <p className="text-caption text-muted-foreground">
            {t("workspace.processing.hint")}
          </p>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 shrink-0"
          aria-label={t("workspace.processing.dismiss")}
          onClick={onDismiss}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
