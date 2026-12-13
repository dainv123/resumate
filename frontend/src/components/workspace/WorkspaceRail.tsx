"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import type { NextActionKind } from "./workspace-derive";

const RAIL_KEYS: Record<
  NextActionKind,
  { title: string; body: string; cta: string }
> = {
  uploadCv: {
    title: "workspace.rail.uploadCv.title",
    body: "workspace.rail.uploadCv.body",
    cta: "workspace.rail.uploadCv.cta",
  },
  selectCv: {
    title: "workspace.rail.selectCv.title",
    body: "workspace.rail.selectCv.body",
    cta: "workspace.rail.selectCv.cta",
  },
  pasteJd: {
    title: "workspace.rail.pasteJd.title",
    body: "workspace.rail.pasteJd.body",
    cta: "workspace.rail.pasteJd.cta",
  },
  tailor: {
    title: "workspace.rail.tailor.title",
    body: "workspace.rail.tailor.body",
    cta: "workspace.rail.tailor.cta",
  },
  analyze: {
    title: "workspace.rail.analyze.title",
    body: "workspace.rail.analyze.body",
    cta: "workspace.rail.analyze.cta",
  },
  coverLetter: {
    title: "workspace.rail.coverLetter.title",
    body: "workspace.rail.coverLetter.body",
    cta: "workspace.rail.coverLetter.cta",
  },
  done: {
    title: "workspace.rail.done.title",
    body: "workspace.rail.done.body",
    cta: "workspace.rail.done.cta",
  },
};

type WorkspaceRailProps = {
  kind: NextActionKind;
  onAction: (kind: NextActionKind) => void;
  onQuickLog: () => void;
  busy?: boolean;
};

export default function WorkspaceRail({
  kind,
  onAction,
  onQuickLog,
  busy,
}: WorkspaceRailProps) {
  const { t } = useLanguage();
  const keys = RAIL_KEYS[kind];

  return (
    <aside className="space-y-4 rounded-sm border border-border p-4">
      <div className="space-y-1">
        <h2 className="text-h3 text-foreground">{t(keys.title)}</h2>
        <p className="text-body-sm text-muted-foreground">{t(keys.body)}</p>
      </div>

      {kind === "uploadCv" ? (
        <Button asChild variant="primary" size="sm">
          <Link href="/dashboard/cv">{t(keys.cta)}</Link>
        </Button>
      ) : (
        <Button
          type="button"
          variant="primary"
          size="sm"
          disabled={busy}
          onClick={() => onAction(kind)}
        >
          {t(keys.cta)}
        </Button>
      )}

      {kind === "done" ? (
        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/jobs">{t("workspace.historyLink")}</Link>
        </Button>
      ) : null}

      <Button type="button" variant="outline" size="sm" onClick={onQuickLog}>
        {t("workspace.rail.quickLog")}
      </Button>
    </aside>
  );
}
