"use client";

import { FolderKanban, Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";

type ProjectsEmptyProps = {
  onAdd: () => void;
};

export default function ProjectsEmpty({ onAdd }: ProjectsEmptyProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <FolderKanban className="h-12 w-12 text-muted-foreground" aria-hidden />
      <div className="space-y-1">
        <h2 className="text-h2 text-foreground">{t("projectsGrid.empty.title")}</h2>
        <p className="text-body-sm text-muted-foreground">
          {t("projectsGrid.empty.body")}
        </p>
      </div>
      <Button type="button" variant="primary" onClick={onAdd}>
        <Plus aria-hidden />
        {t("projectsGrid.empty.cta")}
      </Button>
    </div>
  );
}
