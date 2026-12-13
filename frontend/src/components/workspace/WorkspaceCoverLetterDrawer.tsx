"use client";

import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

type WorkspaceCoverLetterDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coverLetter: string;
};

export default function WorkspaceCoverLetterDrawer({
  open,
  onOpenChange,
  coverLetter,
}: WorkspaceCoverLetterDrawerProps) {
  const { t } = useLanguage();

  const handleCopy = async () => {
    if (!coverLetter.trim()) return;
    await navigator.clipboard.writeText(coverLetter);
    toast(t("workspace.drawers.copied"));
  };

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t("workspace.drawers.coverTitle")}</DrawerTitle>
          <DrawerDescription>
            {t("workspace.drawers.coverHint")}
          </DrawerDescription>
        </DrawerHeader>

        <div className="overflow-y-auto px-4 pb-2 max-h-[60vh]">
          <pre className="whitespace-pre-wrap rounded-sm border border-border bg-muted/30 p-3 text-body-sm text-foreground font-sans">
            {coverLetter.trim() || t("workspace.results.statusMissing")}
          </pre>
        </div>

        <DrawerFooter className="sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("workspace.drawers.close")}
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => void handleCopy()}
            disabled={!coverLetter.trim()}
          >
            {t("workspace.drawers.copy")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
