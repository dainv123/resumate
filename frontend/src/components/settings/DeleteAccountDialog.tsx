"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DELETE_CONFIRM_TOKEN } from "./settings-derive";

type DeleteAccountDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  loading?: boolean;
};

export default function DeleteAccountDialog({
  open,
  onOpenChange,
  onConfirm,
  loading,
}: DeleteAccountDialogProps) {
  const { t } = useLanguage();
  const [confirmText, setConfirmText] = useState("");

  const canDelete = confirmText === DELETE_CONFIRM_TOKEN;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setConfirmText("");
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("settings.deleteAccount")}</DialogTitle>
          <DialogDescription>
            {t("settings.deleteDialogBody")}
          </DialogDescription>
        </DialogHeader>
        <Input
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          label={t("settings.typeDelete")}
          placeholder={t("settings.typeDeletePlaceholder")}
          autoComplete="off"
        />
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {t("settings.cancel")}
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            loading={loading}
            disabled={!canDelete || loading}
          >
            {t("settings.deleteAccount")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
