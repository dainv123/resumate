"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { CV } from "@/lib/cv";
import { cvApi } from "@/lib/cv";
import { useCvsPaginated } from "@/hooks/useCvs";
import { useCVActions } from "@/hooks/useCVActions";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import RenameCvModal from "@/components/cv/RenameCvModal";
import CvsEmpty from "./CvsEmpty";
import CvsGrid from "./CvsGrid";
import CvsToolbar from "./CvsToolbar";
import CvsUploadDialog from "./CvsUploadDialog";
import {
  CVS_VIEW_KEY,
  filterCvsByView,
  parseCvsView,
  type CvsSortBy,
  type CvsSortOrder,
  type CvsViewId,
} from "./cvs-derive";

const PAGE_SIZE = 12;

export default function CvsPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { handleDelete, handleDuplicate, handleExport } = useCVActions();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState<CvsSortBy>("updatedAt");
  const [sortOrder, setSortOrder] = useState<CvsSortOrder>("DESC");
  const [view, setView] = useState<CvsViewId>("all");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [renaming, setRenaming] = useState<CV | null>(null);

  useEffect(() => {
    setView(parseCvsView(localStorage.getItem(CVS_VIEW_KEY)));
  }, []);

  useEffect(() => {
    const id = window.setTimeout(() => setDebouncedSearch(search), 250);
    return () => window.clearTimeout(id);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, sortBy, sortOrder, view]);

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useCvsPaginated({
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch || undefined,
    sortBy,
    sortOrder,
  });

  const pageCvs = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const hasNext = data?.hasNext ?? false;
  const hasPrev = data?.hasPrev ?? false;

  const visible = useMemo(
    () => filterCvsByView(data?.data ?? [], view),
    [data, view]
  );

  const handleViewChange = (next: CvsViewId) => {
    setView(next);
    localStorage.setItem(CVS_VIEW_KEY, next);
  };

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    handleViewChange("all");
  };

  const pageEmpty =
    !isLoading &&
    !isError &&
    total === 0 &&
    !debouncedSearch.trim() &&
    view === "all";

  const filterEmpty =
    !isLoading &&
    !isError &&
    !pageEmpty &&
    visible.length === 0;

  return (
    <div className="space-y-4">
      {isError ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-destructive/40 bg-card px-4 py-3">
          <p className="text-body-sm text-foreground">{t("cvs.error")}</p>
          <Button type="button" variant="outline" size="sm" onClick={() => void refetch()}>
            {t("cvs.retry")}
          </Button>
        </div>
      ) : null}

      <CvsToolbar
        count={view === "all" ? total : visible.length}
        view={view}
        onViewChange={handleViewChange}
        search={search}
        onSearchChange={setSearch}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onSortByChange={setSortBy}
        onSortOrderChange={setSortOrder}
        onUpload={() => setUploadOpen(true)}
        disabled={isLoading}
      />

      {pageEmpty ? (
        <CvsEmpty onUpload={() => setUploadOpen(true)} />
      ) : filterEmpty ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <p className="text-body text-foreground">
            {t("cvs.filterEmpty.title")}
          </p>
          <Button type="button" variant="outline" size="sm" onClick={clearFilters}>
            {t("cvs.filterEmpty.clear")}
          </Button>
        </div>
      ) : (
        <>
          <CvsGrid
            cvs={visible}
            loading={isLoading}
            onRename={setRenaming}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onExportPdf={(id) => void handleExport(id, pageCvs, "pdf")}
          />
          {totalPages > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <p className="text-body-sm text-muted-foreground">
                {t("cvs.pagination.page", { page, totalPages })}
              </p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!hasPrev || isLoading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  {t("cvs.pagination.previous")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={!hasNext || isLoading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t("cvs.pagination.next")}
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <CvsUploadDialog open={uploadOpen} onOpenChange={setUploadOpen} />

      <RenameCvModal
        isOpen={renaming !== null}
        currentName={renaming?.originalFileName || ""}
        onClose={() => setRenaming(null)}
        onSave={async (name) => {
          if (!renaming) return;
          await cvApi.updateCv(renaming.id, { originalFileName: name });
          void queryClient.invalidateQueries({ queryKey: ["cvs"] });
        }}
      />
    </div>
  );
}
