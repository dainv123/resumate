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
import { Skeleton } from "@/components/ui/skeleton";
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
    updateMutation.mutate({
      parsedData: formData,
      version: cv.version,
      isTailored: cv.isTailored,
      tailoredForJob: cv.tailoredForJob,
      improvementNotes: cv.improvementNotes,
    });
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
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-card px-4 py-3 text-card-foreground"
        >
          <p className="text-body text-foreground">{t("cvEdit.error")}</p>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
              {t("cvEdit.retry")}
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard/cv">{t("cvEdit.backToCvs")}</Link>
            </Button>
          </div>
        </div>
        {error instanceof Error ? (
          <p className="text-body-sm text-muted-foreground">{error.message}</p>
        ) : null}
      </div>
    );
  }

  const saving = updateMutation.isPending;
  const saveDisabled = !dirty || !formData;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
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
        <div className="mt-6">
          <FormSkeleton />
        </div>
      ) : !formData ? (
        <CvEditEmpty cvId={id} />
      ) : (
        <div className="mt-6 flex flex-col gap-6 lg:flex-row">
          {sections.length > 1 ? (
            <nav
              aria-label={t("cvEdit.sectionsNav")}
              className="shrink-0 lg:w-44"
            >
              <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                {sections.map((sectionId) => (
                  <li key={sectionId}>
                    <a
                      href={`#${sectionAnchorId(sectionId)}`}
                      className="block whitespace-nowrap rounded-sm px-2 py-1.5 text-body-sm !text-foreground no-underline hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {labelForKey(sectionId, t)}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="min-w-0 flex-1">
            <DynamicFormEditor
              formData={formData}
              onUpdate={handleUpdate}
              isEditing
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
