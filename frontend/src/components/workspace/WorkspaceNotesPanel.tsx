"use client";

import { StickyNote } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import type { SessionNote } from "./workspace-derive";

type WorkspaceNotesPanelProps = {
  notes: SessionNote[];
  canAdd: boolean;
  onAdd: () => void;
};

export default function WorkspaceNotesPanel({
  notes,
  canAdd,
  onAdd,
}: WorkspaceNotesPanelProps) {
  const { t } = useLanguage();

  return (
    <div
      className="space-y-4"
      role="tabpanel"
      aria-labelledby="workspace-tab-notes"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-foreground">
          {t("workspace.notes.title")}
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canAdd}
          onClick={onAdd}
        >
          <StickyNote aria-hidden />
          {t("workspace.notes.add")}
        </Button>
      </div>

      {!canAdd ? (
        <p className="text-body-sm text-muted-foreground">
          {t("workspace.quickLog.needSession")}
        </p>
      ) : notes.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-6">
          <p className="text-body text-muted-foreground">
            {t("workspace.notes.empty")}
          </p>
          <Button type="button" variant="primary" size="sm" onClick={onAdd}>
            <StickyNote aria-hidden />
            {t("workspace.notes.add")}
          </Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li
              key={note.id}
              className="rounded-md border border-border bg-muted/30 px-3 py-2 text-body-sm text-foreground"
            >
              <p className="whitespace-pre-wrap">{note.text}</p>
              <p className="mt-1 text-caption text-muted-foreground">
                {new Date(note.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
