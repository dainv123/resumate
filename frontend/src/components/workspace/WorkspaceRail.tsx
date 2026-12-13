"use client";

import { useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  FileText,
  Gauge,
  NotebookPen,
  StickyNote,
  Table2,
  Upload,
  UserRoundSearch,
  Wand2,
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { NextActionKind } from "./workspace-derive";

const RAIL_KEYS: Record<
  NextActionKind,
  { title: string; body: string; cta: string; Icon: LucideIcon }
> = {
  uploadCv: {
    title: "workspace.rail.uploadCv.title",
    body: "workspace.rail.uploadCv.body",
    cta: "workspace.rail.uploadCv.cta",
    Icon: Upload,
  },
  selectCv: {
    title: "workspace.rail.selectCv.title",
    body: "workspace.rail.selectCv.body",
    cta: "workspace.rail.selectCv.cta",
    Icon: UserRoundSearch,
  },
  pasteJd: {
    title: "workspace.rail.pasteJd.title",
    body: "workspace.rail.pasteJd.body",
    cta: "workspace.rail.pasteJd.cta",
    Icon: NotebookPen,
  },
  tailor: {
    title: "workspace.rail.tailor.title",
    body: "workspace.rail.tailor.body",
    cta: "workspace.rail.tailor.cta",
    Icon: Wand2,
  },
  analyze: {
    title: "workspace.rail.analyze.title",
    body: "workspace.rail.analyze.body",
    cta: "workspace.rail.analyze.cta",
    Icon: Gauge,
  },
  coverLetter: {
    title: "workspace.rail.coverLetter.title",
    body: "workspace.rail.coverLetter.body",
    cta: "workspace.rail.coverLetter.cta",
    Icon: FileText,
  },
  done: {
    title: "workspace.rail.done.title",
    body: "workspace.rail.done.body",
    cta: "workspace.rail.done.cta",
    Icon: Table2,
  },
};

type RunOpts = {
  forceNew?: boolean;
  jobTitle?: string;
  company?: string;
};

type RailVisibility = {
  canRun: boolean;
  showTailor: boolean;
  showAnalyze: boolean;
  showCover: boolean;
  showGenerateNew: boolean;
};

type WorkspaceRailProps = {
  kind: NextActionKind;
  visibility: RailVisibility;
  onAction: (kind: NextActionKind) => void;
  onAnalyze: (opts?: RunOpts) => void;
  onTailor: (opts?: { forceNew?: boolean }) => void;
  onCoverLetter: (opts?: RunOpts) => void;
  onQuickLog: () => void;
  busy?: boolean;
};

export default function WorkspaceRail({
  kind,
  visibility,
  onAction,
  onAnalyze,
  onTailor,
  onCoverLetter,
  onQuickLog,
  busy,
}: WorkspaceRailProps) {
  const { t } = useLanguage();
  const keys = RAIL_KEYS[kind];
  const CtaIcon = keys.Icon;
  const [forceFieldsOpen, setForceFieldsOpen] = useState(false);
  const [forceTitle, setForceTitle] = useState("");
  const [forceCompany, setForceCompany] = useState("");

  const setupKind =
    kind === "uploadCv" || kind === "selectCv" || kind === "pasteJd";
  const showRun =
    visibility.showTailor || visibility.showAnalyze || visibility.showCover;

  return (
    <aside className="space-y-4 rounded-sm border border-border p-4">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold text-foreground">
          {t(keys.title)}
        </h2>
        <p className="text-body-sm text-muted-foreground">{t(keys.body)}</p>
      </div>

      {setupKind ? (
        <div className="flex flex-col gap-2">
          {kind === "uploadCv" ? (
            <Button asChild variant="primary" className="w-full">
              <Link href="/dashboard/cv">
                <CtaIcon aria-hidden />
                {t(keys.cta)}
              </Link>
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              className="w-full"
              onClick={() => onAction(kind)}
            >
              <CtaIcon aria-hidden />
              {t(keys.cta)}
            </Button>
          )}
        </div>
      ) : null}

      {showRun ? (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">
            {t("workspace.overview.sectionRun")}
          </p>
          <div className="flex flex-col gap-2">
            {visibility.showTailor ? (
              <Button
                type="button"
                variant={kind === "tailor" ? "primary" : "outline"}
                className="w-full whitespace-nowrap"
                disabled={busy}
                onClick={() => onTailor()}
              >
                <Wand2 aria-hidden />
                {t("workspace.overview.tailor")}
              </Button>
            ) : null}
            {visibility.showAnalyze ? (
              <Button
                type="button"
                variant={kind === "analyze" ? "primary" : "outline"}
                className="w-full whitespace-nowrap"
                disabled={busy || !visibility.canRun}
                onClick={() => onAnalyze()}
              >
                <Gauge aria-hidden />
                {t("workspace.overview.analyze")}
              </Button>
            ) : null}
            {visibility.showCover ? (
              <Button
                type="button"
                variant={kind === "coverLetter" ? "primary" : "outline"}
                className="w-full whitespace-nowrap"
                disabled={busy || !visibility.canRun}
                onClick={() => onCoverLetter()}
              >
                <FileText aria-hidden />
                {t("workspace.overview.coverLetter")}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {kind === "done" ? (
        <Button
          type="button"
          variant="primary"
          className="w-full"
          onClick={() => onAction("done")}
        >
          <Table2 aria-hidden />
          {t(keys.cta)}
        </Button>
      ) : null}

      {visibility.showGenerateNew ? (
        <div className="space-y-2 rounded-md border border-border p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-body-sm font-medium text-foreground">
              {t("workspace.overview.generateNewHeading")}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setForceFieldsOpen((v) => !v)}
            >
              {forceFieldsOpen
                ? t("workspace.overview.hideFields")
                : t("workspace.overview.showFields")}
            </Button>
          </div>
          {forceFieldsOpen ? (
            <div className="grid gap-2">
              <Input
                label={t("workspace.overview.newTitle")}
                value={forceTitle}
                onChange={(e) => setForceTitle(e.target.value)}
                placeholder={t("workspace.overview.newTitlePlaceholder")}
              />
              <Input
                label={t("workspace.overview.newCompany")}
                value={forceCompany}
                onChange={(e) => setForceCompany(e.target.value)}
                placeholder={t("workspace.overview.newCompanyPlaceholder")}
              />
            </div>
          ) : null}
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              variant="table"
              size="sm"
              className="w-full"
              disabled={busy || !visibility.canRun}
              onClick={() => onTailor({ forceNew: true })}
            >
              <Wand2 aria-hidden />
              {t("workspace.overview.generateNewTailor")}
            </Button>
            <Button
              type="button"
              variant="table"
              size="sm"
              className="w-full"
              disabled={busy || !visibility.canRun}
              onClick={() =>
                onAnalyze({
                  forceNew: true,
                  jobTitle: forceTitle.trim() || undefined,
                  company: forceCompany.trim() || undefined,
                })
              }
            >
              <Gauge aria-hidden />
              {t("workspace.overview.generateNewAnalyze")}
            </Button>
            <Button
              type="button"
              variant="table"
              size="sm"
              className="w-full"
              disabled={busy || !visibility.canRun}
              onClick={() =>
                onCoverLetter({
                  forceNew: true,
                  jobTitle: forceTitle.trim() || undefined,
                  company: forceCompany.trim() || undefined,
                })
              }
            >
              <FileText aria-hidden />
              {t("workspace.overview.generateNewCover")}
            </Button>
          </div>
        </div>
      ) : null}

      <Button
        type="button"
        variant="outline"
        className="w-full"
        onClick={onQuickLog}
      >
        <StickyNote aria-hidden />
        {t("workspace.rail.quickLog")}
      </Button>
    </aside>
  );
}
