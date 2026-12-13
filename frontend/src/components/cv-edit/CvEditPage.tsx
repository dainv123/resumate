"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { cvApi, type CV } from "@/lib/cv";
import type { CVData } from "@/types/cv.types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import DynamicFormEditor from "@/components/cv/DynamicFormEditor";
import CvEditDiscardDialog from "./CvEditDiscardDialog";
import CvEditEmpty from "./CvEditEmpty";
import CvEditFooter from "./CvEditFooter";
import CvEditToolbar from "./CvEditToolbar";
import {
  cloneParsedData,
  isFormDirty,
  labelForKey,
  sectionAnchorId,
  sectionIdsFromFormData,
} from "./cv-edit-derive";

function FormSkeleton() {
  return (
    <div className="space-y-0" aria-hidden>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-3 border-b border-border py-4">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-3/4" />
        </div>
      ))}
    </div>
  );
}

export default function CvEditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<CVData | null>(null);
  const [baseline, setBaseline] = useState<CVData | null>(null);
  const [discardOpen, setDiscardOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [focusNonce, setFocusNonce] = useState(0);
  const [collapseSectionId, setCollapseSectionId] = useState<string | null>(
    null
  );

  const focusSection = useCallback(
    (sectionId: string) => {
      if (activeSection === sectionId) {
        setCollapseSectionId(sectionId);
        setActiveSection(null);
        window.history.replaceState(
          null,
          "",
          `${window.location.pathname}${window.location.search}`
        );
        return;
      }
      setCollapseSectionId(null);
      setActiveSection(sectionId);
      setFocusNonce((n) => n + 1);
      window.history.replaceState(
        null,
        "",
        `#${sectionAnchorId(sectionId)}`
      );
    },
    [activeSection]
  );

  useEffect(() => {
    const fromHash = () => {
      const raw = window.location.hash.replace(/^#/, "");
      if (!raw.startsWith("cv-section-")) return;
      const id = raw.slice("cv-section-".length);
      setCollapseSectionId(null);
      setActiveSection(id);
      setFocusNonce((n) => n + 1);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const {
    data: cv,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["cv", id],
    queryFn: () => cvApi.getCvById(id),
    enabled: !!id,
  });

  useEffect(() => {
    if (!cv?.parsedData) {
      setFormData(null);
      setBaseline(null);
      return;
    }
    const cloned = cloneParsedData(cv.parsedData);
    setFormData(cloned);
    setBaseline(cloneParsedData(cv.parsedData));
  }, [cv?.parsedData]);

  const updateMutation = useMutation({
    mutationFn: (data: Partial<CV>) => cvApi.updateCv(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cv", id] });
      queryClient.invalidateQueries({ queryKey: ["cvs"] });
      if (formData) {
        setBaseline(cloneParsedData(formData));
      }
      toast(t("cvEdit.toast.saved"));
    },
    onError: () => {
      toast(t("cvEdit.toast.saveFailed"));
    },
  });

  const dirty = useMemo(
    () => (formData && baseline ? isFormDirty(formData, baseline) : false),
    [formData, baseline]
  );

  const sections = useMemo(
    () => (formData ? sectionIdsFromFormData(formData) : []),
    [formData]
  );

  const handleUpdate = useCallback(
    (path: string, value: string | string[] | object) => {
      setFormData((prev) => {
        if (!prev) return prev;

        const newData = { ...prev };
        const keys = path.split(".");
        let current: Record<string, unknown> = newData as Record<
          string,
          unknown
        >;

        for (let i = 0; i < keys.length - 1; i++) {
          const key = keys[i];

          if (key.includes("[") && key.includes("]")) {
            const arrayKey = key.substring(0, key.indexOf("["));
            const index = parseInt(
              key.substring(key.indexOf("[") + 1, key.indexOf("]")),
              10
            );

            if (!current[arrayKey]) {
              current[arrayKey] = [];
            } else {
              current[arrayKey] = [...(current[arrayKey] as unknown[])];
            }

            const array = current[arrayKey] as unknown[];
            if (!array[index]) {
              array[index] = {};
            } else {
              array[index] = {
                ...(array[index] as Record<string, unknown>),
              };
            }

            current = array[index] as Record<string, unknown>;
          } else {
            if (!current[key]) {
              current[key] = {};
            } else {
              current[key] = { ...(current[key] as Record<string, unknown>) };
            }
            current = current[key] as Record<string, unknown>;
          }
        }

        const lastKey = keys[keys.length - 1];
        if (lastKey.includes("[") && lastKey.includes("]")) {
          const arrayKey = lastKey.substring(0, lastKey.indexOf("["));
          const index = parseInt(
            lastKey.substring(lastKey.indexOf("[") + 1, lastKey.indexOf("]")),
            10
          );
          const array = current[arrayKey] as unknown[];
          array[index] = value;
        } else {
          current[lastKey] = value;
        }

        return newData;
      });
    },
    []
  );

  const handleSave = () => {
    if (!formData || !cv) return;
    updateMutation.mutate({ parsedData: formData });
  };

  const leaveEdit = () => {
    router.push(`/dashboard/cv/${id}`);
  };

  const handleCancel = () => {
    if (dirty) {
      setDiscardOpen(true);
      return;
    }
    leaveEdit();
  };

  if (isError || (!isLoading && !cv)) {
    return (
      <div className="space-y-4">
        <Card role="alert">
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <p className="text-sm">{t("cvEdit.error")}</p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => refetch()}
              >
                {t("cvEdit.retry")}
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link href="/dashboard/cv">{t("cvEdit.backToCvs")}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
        {error instanceof Error ? (
          <p className="text-sm text-muted-foreground">{error.message}</p>
        ) : null}
      </div>
    );
  }

  const saving = updateMutation.isPending;
  const saveDisabled = !dirty || !formData;

  return (
    <div className="space-y-4">
      <CvEditToolbar
        filename={cv?.originalFileName}
        cvId={id}
        dirty={dirty}
        saving={saving}
        saveDisabled={saveDisabled}
        loading={isLoading}
        onSave={handleSave}
        onCancel={handleCancel}
      />

      {isLoading ? (
        <FormSkeleton />
      ) : !formData ? (
        <CvEditEmpty cvId={id} />
      ) : (
        <div className="flex flex-col gap-4 lg:flex-row">
          {sections.length > 1 ? (
            <nav
              aria-label={t("cvEdit.sectionsNav")}
              className="shrink-0 lg:sticky lg:top-4 lg:w-44 lg:self-start"
            >
              <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {sections.map((sectionId) => {
                  const active = activeSection === sectionId;
                  return (
                    <li key={sectionId}>
                      <a
                        href={`#${sectionAnchorId(sectionId)}`}
                        aria-current={active ? "true" : undefined}
                        onClick={(e) => {
                          e.preventDefault();
                          focusSection(sectionId);
                        }}
                        className={cn(
                          "block whitespace-nowrap rounded-md px-2 py-1.5 text-sm no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          active
                            ? "bg-accent font-medium text-foreground"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        {labelForKey(sectionId, t)}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ) : null}

          <div className="min-w-0 flex-1">
            <DynamicFormEditor
              formData={formData}
              onUpdate={handleUpdate}
              isEditing
              focusSectionId={activeSection}
              focusNonce={focusNonce}
              collapseSectionId={collapseSectionId}
              onSectionToggle={(sectionId, open) => {
                if (open) {
                  setCollapseSectionId(null);
                  setActiveSection(sectionId);
                } else if (activeSection === sectionId) {
                  setActiveSection(null);
                }
              }}
            />
            <CvEditFooter
              dirty={dirty}
              saving={saving}
              saveDisabled={saveDisabled}
              onSave={handleSave}
              onCancel={handleCancel}
            />
          </div>
        </div>
      )}

      <CvEditDiscardDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        onDiscard={() => {
          setDiscardOpen(false);
          leaveEdit();
        }}
      />
    </div>
  );
}
