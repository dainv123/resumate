"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ChangePasswordDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    oldPassword: string;
    newPassword: string;
  }) => void;
  loading?: boolean;
};

export default function ChangePasswordDialog({
  open,
  onOpenChange,
  onSubmit,
  loading,
}: ChangePasswordDialogProps) {
  const { t } = useLanguage();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const reset = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setLocalError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) {
      setLocalError(t("settings.allFieldsRequired"));
      return;
    }
    if (newPassword.length < 8) {
      setLocalError(t("settings.passwordTooShort"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError(t("settings.passwordMismatch"));
      return;
    }
    setLocalError(null);
    onSubmit({ oldPassword, newPassword });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("settings.changePassword")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            label={t("settings.currentPassword")}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            placeholder={t("settings.currentPasswordPlaceholder")}
            autoComplete="current-password"
          />
          <Input
            type="password"
            label={t("settings.newPassword")}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder={t("settings.newPasswordPlaceholder")}
            helperText={t("settings.newPasswordHint")}
            autoComplete="new-password"
          />
          <Input
            type="password"
            label={t("settings.confirmNewPassword")}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder={t("settings.confirmPasswordPlaceholder")}
            autoComplete="new-password"
          />
          {localError ? (
            <p className="text-body-sm text-destructive">{localError}</p>
          ) : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {t("settings.cancel")}
            </Button>
            <Button type="submit" variant="primary" loading={loading}>
              {t("settings.updatePassword")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
