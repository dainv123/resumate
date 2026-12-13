"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type QuickLogDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialNote: string;
  canSave: boolean;
  onSave: (note: string) => void;
};

export default function QuickLogDialog({
  open,
  onOpenChange,
  initialNote,
  canSave,
  onSave,
}: QuickLogDialogProps) {
  const { t } = useLanguage();
  const [note, setNote] = useState(initialNote);

  useEffect(() => {
    if (open) setNote(initialNote);
  }, [open, initialNote]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("workspace.quickLog.title")}</DialogTitle>
          <DialogDescription>
            {canSave
              ? t("workspace.quickLog.hint")
              : t("workspace.quickLog.needSession")}
          </DialogDescription>
        </DialogHeader>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={4}
          placeholder={t("workspace.quickLog.placeholder")}
          disabled={!canSave}
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("workspace.quickLog.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!canSave}
            onClick={() => {
              onSave(note);
              onOpenChange(false);
            }}
          >
            {t("workspace.quickLog.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
