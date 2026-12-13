"use client";

import { Plus, Search } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type ProjectsToolbarProps = {
  count: number;
  search: string;
  onSearchChange: (value: string) => void;
  onAdd: () => void;
  disabled?: boolean;
};

export default function ProjectsToolbar({
  count,
  search,
  onSearchChange,
  onAdd,
  disabled,
}: ProjectsToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="sticky top-0 z-20 space-y-1 bg-background/95 pb-1 pt-1 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("projectsGrid.title")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("projectsGrid.count", { count })}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[12rem] flex-1 sm:max-w-xs sm:flex-none">
            <Input
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t("projectsGrid.searchPlaceholder")}
              aria-label={t("projectsGrid.searchPlaceholder")}
              leftIcon={<Search className="h-4 w-4" aria-hidden />}
              disabled={disabled}
            />
          </div>
          <Button type="button" size="sm" onClick={onAdd} disabled={disabled}>
            <Plus aria-hidden />
            {t("projectsGrid.add")}
          </Button>
        </div>
      </div>
    </div>
  );
}
