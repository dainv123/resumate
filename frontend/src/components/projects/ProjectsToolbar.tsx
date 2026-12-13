"use client";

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
    <div className="sticky top-0 z-20 space-y-3 border-b border-border bg-background/95 pb-3 pt-1 backdrop-blur">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-h1 text-foreground">{t("projectsGrid.title")}</h1>
          <p className="text-body-sm text-muted-foreground">
            {t("projectsGrid.count", { count })}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("projectsGrid.searchPlaceholder")}
            aria-label={t("projectsGrid.searchPlaceholder")}
            className="sm:w-56"
            disabled={disabled}
          />
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onAdd}
            disabled={disabled}
          >
            {t("projectsGrid.add")}
          </Button>
        </div>
      </div>
    </div>
  );
}
