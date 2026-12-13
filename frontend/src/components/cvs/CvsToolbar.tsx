"use client";

import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import CvsViews from "./CvsViews";
import type { CvsSortBy, CvsSortOrder, CvsViewId } from "./cvs-derive";

type CvsToolbarProps = {
  count: number;
  view: CvsViewId;
  onViewChange: (view: CvsViewId) => void;
  search: string;
  onSearchChange: (value: string) => void;
  sortBy: CvsSortBy;
  sortOrder: CvsSortOrder;
  onSortByChange: (value: CvsSortBy) => void;
  onSortOrderChange: (value: CvsSortOrder) => void;
  onUpload: () => void;
  disabled?: boolean;
};

export default function CvsToolbar({
  count,
  view,
  onViewChange,
  search,
  onSearchChange,
  sortBy,
  sortOrder,
  onSortByChange,
  onSortOrderChange,
  onUpload,
  disabled,
}: CvsToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="sticky top-0 z-20 space-y-3 border-b border-border bg-background/95 pb-3 pt-1 backdrop-blur">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-h1 text-foreground">{t("cvs.title")}</h1>
          <p className="text-body-sm text-muted-foreground">
            {t("cvs.count", { count })}
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t("cvs.searchPlaceholder")}
            aria-label={t("cvs.searchPlaceholder")}
            className="sm:w-56"
            disabled={disabled}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="sm" disabled={disabled}>
                {t("cvs.sort.label")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {(
                [
                  ["updatedAt", "cvs.sort.updatedAt"],
                  ["createdAt", "cvs.sort.createdAt"],
                  ["originalFileName", "cvs.sort.originalFileName"],
                ] as const
              ).map(([key, labelKey]) => (
                <DropdownMenuItem
                  key={key}
                  onSelect={() => onSortByChange(key)}
                >
                  {t(labelKey)}
                  {sortBy === key ? " ✓" : ""}
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => onSortOrderChange("ASC")}>
                {t("cvs.sort.asc")}
                {sortOrder === "ASC" ? " ✓" : ""}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onSortOrderChange("DESC")}>
                {t("cvs.sort.desc")}
                {sortOrder === "DESC" ? " ✓" : ""}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onUpload}
            disabled={disabled}
          >
            {t("cvs.upload")}
          </Button>
        </div>
      </div>
      <CvsViews value={view} onChange={onViewChange} disabled={disabled} />
    </div>
  );
}
