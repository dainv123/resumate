"use client";

import { useEffect, useState } from "react";
import type { CV } from "@/lib/cv";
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
import ProjectLinkedCvsField from "./ProjectLinkedCvsField";

type ProjectCvsDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cvs: CV[];
  selectedCvIds: string[];
  onConfirm: (ids: string[]) => void;
  loading?: boolean;
};

export default function ProjectCvsDrawer({
  open,
  onOpenChange,
  cvs,
  selectedCvIds: initialIds,
  onConfirm,
  loading,
}: ProjectCvsDrawerProps) {
  const { t } = useLanguage();
  const [selectedIds, setSelectedIds] = useState<string[]>(initialIds);

  useEffect(() => {
    if (open) setSelectedIds(initialIds);
  }, [open, initialIds]);

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex max-h-[90vh] w-full flex-col">
        <DrawerHeader>
          <DrawerTitle>{t("projectsGrid.manageCvs")}</DrawerTitle>
          <DrawerDescription>
            {t("projectsGrid.form.linkedHint")}
          </DrawerDescription>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-2">
          <ProjectLinkedCvsField
            cvs={cvs}
            selectedIds={selectedIds}
            onChange={setSelectedIds}
            disabled={loading}
            maxHeightClass="max-h-[50vh]"
          />
        </div>
        <DrawerFooter className="flex-row justify-end gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            {t("projectsGrid.sheet.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={loading}
            onClick={() => onConfirm(selectedIds)}
          >
            {t("projectsGrid.sheet.save")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
