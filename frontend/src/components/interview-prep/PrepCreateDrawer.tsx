"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import type { CV } from "@/lib/cv";
import CreatePrepForm, {
  type CreatePrepFormValues,
} from "./CreatePrepForm";

type PrepCreateDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  cvs: CV[];
  loading?: boolean;
  onSubmit: (values: CreatePrepFormValues) => void;
};

export default function PrepCreateDrawer({
  open,
  onOpenChange,
  cvs,
  loading,
  onSubmit,
}: PrepCreateDrawerProps) {
  const { t } = useLanguage();

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex max-h-[90vh] w-full flex-col">
        <DrawerHeader>
          <DrawerTitle>{t("interviewPrep.create.title")}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
          <CreatePrepForm
            cvs={cvs}
            loading={loading}
            embedded
            fetchJobDescriptions={open}
            onSubmit={onSubmit}
            onCancel={() => onOpenChange(false)}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
