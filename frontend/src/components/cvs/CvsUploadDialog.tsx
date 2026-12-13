"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/contexts/LanguageContext";
import CVUpload from "@/components/cv/CVUpload";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CvsUploadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function CvsUploadDialog({
  open,
  onOpenChange,
}: CvsUploadDialogProps) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{t("cvs.uploadDialog.title")}</DialogTitle>
        </DialogHeader>
        <CVUpload
          onSuccess={() => {
            void queryClient.invalidateQueries({ queryKey: ["cvs"] });
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
