"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Mail,
  Phone,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { CVData } from "@/types/cv.types";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/Input";
import { Label } from "@/components/ui/label";
import { TruncatedTooltip } from "@/components/ui/truncated-tooltip";
import {
  arrayItemDomId,
  createEmptyArrayItem,
  isPrimitiveArrayItem,
  labelForKey,
  sectionAnchorId,
} from "@/components/cv-edit/cv-edit-derive";

interface DynamicFormEditorProps {
  formData: CVData;
  onUpdate: (path: string, value: string | string[] | object) => void;
  isEditing?: boolean;
  className?: string;
  /** Section key (e.g. `volunteer`) — expand + scroll when set. */
  focusSectionId?: string | null;
  /** Bump to re-run expand/scroll for the same section. */
  focusNonce?: number;
  /** Section key to collapse (nav toggle). */
  collapseSectionId?: string | null;
  onSectionToggle?: (sectionId: string, open: boolean) => void;
}

type PendingConfirm = {
  title: string;
  body: string;
  onConfirm: () => void;
} | null;

const DEFAULT_OPEN = new Set([
  "contact",
  "name",
  "email",
  "phone",
  "summary",
  "experience",
]);

/** Flat accordion section — border divider only (no nested Card shells). */
function SectionBlock({
  id,
  title,
  icon,
  badge,
  open,
  onOpenChange,
  children,
}: {
  id: string;
  title: string;
  icon?: React.ReactNode;
  badge?: string | number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={() => onOpenChange(!open)}
        className="flex w-full items-center justify-between gap-3 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-expanded={open}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          {icon ? (
            <span className="shrink-0 text-muted-foreground">{icon}</span>
          ) : null}
          <TruncatedTooltip
            as="h3"
            text={title}
            className="text-sm font-semibold text-foreground"
          />
          {badge !== undefined ? (
            <Badge variant="secondary">{String(badge)}</Badge>
          ) : null}
        </div>
        {open ? (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        )}
      </button>
      {open ? <div className="space-y-4 pb-5 pt-1">{children}</div> : null}
    </section>
  );
}

export default function DynamicFormEditor({
  formData,
  onUpdate,
  isEditing = true,
  className = "",
  focusSectionId = null,
  focusNonce = 0,
  collapseSectionId = null,
  onSectionToggle,
}: DynamicFormEditorProps) {
  const { t } = useLanguage();
  const [pending, setPending] = useState<PendingConfirm>(null);
  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set(DEFAULT_OPEN)
  );
  const pendingFocusRef = useRef<{ path: string; index: number } | null>(null);

  useEffect(() => {
    const pendingFocus = pendingFocusRef.current;
    if (!pendingFocus) return;
    const el = document.getElementById(
      arrayItemDomId(pendingFocus.path, pendingFocus.index)
    );
    if (!el) return;
    pendingFocusRef.current = null;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.querySelector<HTMLElement>("input, textarea")?.focus();
  }, [formData]);

  const setSectionOpen = useCallback(
    (sectionId: string, open: boolean) => {
      setOpenIds((prev) => {
        const next = new Set(prev);
        if (open) next.add(sectionId);
        else next.delete(sectionId);
        return next;
      });
      onSectionToggle?.(sectionId, open);
    },
    [onSectionToggle]
  );

  useEffect(() => {
    if (!focusSectionId) return;
    setOpenIds((prev) => {
      const next = new Set(prev);
      next.add(focusSectionId);
      return next;
    });
    const el = document.getElementById(sectionAnchorId(focusSectionId));
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [focusSectionId, focusNonce]);

  useEffect(() => {
    if (!collapseSectionId) return;
    setOpenIds((prev) => {
      if (!prev.has(collapseSectionId)) return prev;
      const next = new Set(prev);
      next.delete(collapseSectionId);
      return next;
    });
  }, [collapseSectionId]);

  const getSectionIcon = (key: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      experience: <Briefcase className="h-4 w-4 text-muted-foreground" />,
      education: <GraduationCap className="h-4 w-4 text-muted-foreground" />,
      skills: <Award className="h-4 w-4 text-muted-foreground" />,
      email: <Mail className="h-4 w-4 text-muted-foreground" />,
      phone: <Phone className="h-4 w-4 text-muted-foreground" />,
    };
    return (
      iconMap[key.toLowerCase()] || (
        <User className="h-4 w-4 text-muted-foreground" />
      )
    );
  };

  const updateField = useCallback(
    (path: string, value: string | string[] | object) => {
      onUpdate(path, value);
    },
    [onUpdate]
  );

  const askConfirm = useCallback(
    (title: string, body: string, onConfirm: () => void) => {
      setPending({ title, body, onConfirm });
    },
    []
  );

  const getFieldType = useCallback((value: unknown): string => {
    if (typeof value === "boolean") return "checkbox";
    if (typeof value === "number") return "number";
    if (typeof value === "string") {
      if (value.includes("@")) return "email";
      if (value.startsWith("http")) return "url";
      if (value.length > 100) return "textarea";
      return "text";
    }
    if (Array.isArray(value)) return "array";
    if (typeof value === "object" && value !== null) return "object";
    return "text";
  }, []);

  const renderField = useCallback(
    (key: string, value: unknown, path: string, label?: string) => {
      const fieldType = getFieldType(value);
      const fieldLabel = label || labelForKey(key, t);

      if (fieldType === "array") {
        const list = Array.isArray(value) ? value : [];
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>{fieldLabel}</Label>
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newArray = [...list];
                    const nextIndex = newArray.length;
                    newArray.push(createEmptyArrayItem(list, key));
                    pendingFocusRef.current = { path, index: nextIndex };
                    updateField(path, newArray);
                  }}
                >
                  <Plus aria-hidden />
                  {t("cvEdit.editor.addItem", { label: fieldLabel })}
                </Button>
              )}
            </div>
            <div className="space-y-2">
              {list.map((item: unknown, index: number) => {
                if (item === undefined || item === null) {
                  return null;
                }
                return (
                  <div
                    key={index}
                    id={arrayItemDomId(path, index)}
                    className="flex scroll-mt-24 items-start gap-2"
                  >
                    {isPrimitiveArrayItem(item) ? (
                      <Input
                        type="text"
                        value={String(item)}
                        onChange={(e) => {
                          const newArray = [...list];
                          newArray[index] = e.target.value;
                          updateField(path, newArray);
                        }}
                        placeholder={t("cvEdit.editor.itemPlaceholder", {
                          label: fieldLabel.toLowerCase(),
                        })}
                        className="flex-1"
                        readOnly={!isEditing}
                      />
                    ) : (
                      <div className="min-w-0 flex-1">
                        {renderField(
                          `${key}[${index}]`,
                          item,
                          `${path}[${index}]`,
                          `${labelForKey(key, t)} ${index + 1}`
                        )}
                      </div>
                    )}
                    {isEditing && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => {
                          const newArray = [...list];
                          newArray.splice(index, 1);
                          updateField(path, newArray);
                        }}
                        aria-label={t("cvEdit.editor.removeItem")}
                        title={t("cvEdit.editor.removeItem")}
                      >
                        <Trash2 />
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      }

      if (fieldType === "object") {
        return (
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">{fieldLabel}</p>
            <div className="space-y-4 border-l border-border pl-3">
              {Object.entries(value || {})
                .filter(
                  ([, subValue]) => subValue !== undefined && subValue !== null
                )
                .map(([subKey, subValue]) => (
                  <div key={subKey}>
                    {renderField(subKey, subValue, `${path}.${subKey}`)}
                  </div>
                ))}
            </div>
          </div>
        );
      }

      if (fieldType === "textarea") {
        return (
          <div className="space-y-2">
            <Label>{fieldLabel}</Label>
            <Textarea
              value={String(value ?? "")}
              onChange={(e) => updateField(path, e.target.value)}
              rows={4}
              placeholder={t("cvEdit.editor.placeholder", {
                label: fieldLabel.toLowerCase(),
              })}
              readOnly={!isEditing}
            />
          </div>
        );
      }

      return (
        <div className="space-y-2">
          <Label>{fieldLabel}</Label>
          <Input
            type={fieldType}
            value={String(value ?? "")}
            onChange={(e) => updateField(path, e.target.value)}
            placeholder={t("cvEdit.editor.placeholder", {
              label: fieldLabel.toLowerCase(),
            })}
            readOnly={!isEditing}
          />
        </div>
      );
    },
    [getFieldType, updateField, isEditing, t]
  );

  const renderSection = useCallback(
    (key: string, value: unknown, path: string, title?: string) => {
      const sectionTitle = title || labelForKey(key, t);
      const isArray = Array.isArray(value);
      const isObject = typeof value === "object" && value !== null && !isArray;

      return (
        <div key={key}>
          {isArray ? (
            <div>
              {(() => {
                const list = (value as unknown[]) || [];
                const primitiveList = list.every(isPrimitiveArrayItem);

                if (primitiveList) {
                  return renderField(key, value, path, sectionTitle);
                }

                return (
                  <>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                      {isEditing && (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const newArray = [...list];
                              const nextIndex = newArray.length;
                              newArray.push(
                                createEmptyArrayItem(list, key)
                              );
                              pendingFocusRef.current = {
                                path,
                                index: nextIndex,
                              };
                              setSectionOpen(key, true);
                              updateField(path, newArray);
                            }}
                          >
                            <Plus aria-hidden />
                            {t("cvEdit.editor.addItem", {
                              label: sectionTitle,
                            })}
                          </Button>
                          {list.length > 0 ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => {
                                askConfirm(
                                  t("cvEdit.editor.removeAllTitle", {
                                    name: sectionTitle,
                                  }),
                                  t("cvEdit.editor.removeAllBody"),
                                  () => updateField(path, [])
                                );
                              }}
                            >
                              <Trash2 aria-hidden />
                              {t("cvEdit.editor.removeAll")}
                            </Button>
                          ) : null}
                        </>
                      )}
                    </div>
                    <div className="divide-y divide-border">
                      {list.map((item: unknown, index: number) => {
                        if (isPrimitiveArrayItem(item)) {
                          return (
                            <div
                              key={index}
                              id={arrayItemDomId(path, index)}
                              className="flex scroll-mt-24 items-start gap-2 py-4 first:pt-0 last:pb-0"
                            >
                              <Input
                                type="text"
                                value={item == null ? "" : String(item)}
                                onChange={(e) => {
                                  const newArray = [...list];
                                  newArray[index] = e.target.value;
                                  updateField(path, newArray);
                                }}
                                placeholder={t("cvEdit.editor.itemPlaceholder", {
                                  label: sectionTitle.toLowerCase(),
                                })}
                                className="flex-1"
                                readOnly={!isEditing}
                              />
                              {isEditing ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="icon-sm"
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() => {
                                    const newArray = [...list];
                                    newArray.splice(index, 1);
                                    updateField(path, newArray);
                                  }}
                                  aria-label={t("cvEdit.editor.removeItem")}
                                  title={t("cvEdit.editor.removeItem")}
                                >
                                  <Trash2 />
                                </Button>
                              ) : null}
                            </div>
                          );
                        }

                        const itemObj =
                          (item as Record<string, unknown>) || {};
                        const hasFields = Object.keys(itemObj).length > 0;
                        const entryLabel = `${sectionTitle} ${index + 1}`;

                        return (
                          <div
                            key={index}
                            id={arrayItemDomId(path, index)}
                            className="scroll-mt-24 space-y-4 py-4 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium text-foreground">
                                {entryLabel}
                              </p>
                              {isEditing ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                  onClick={() => {
                                    askConfirm(
                                      t("cvEdit.editor.removeEntryTitle", {
                                        name: entryLabel,
                                      }),
                                      t("cvEdit.editor.removeEntryBody"),
                                      () => {
                                        const newArray = [...list];
                                        newArray.splice(index, 1);
                                        updateField(path, newArray);
                                      }
                                    );
                                  }}
                                >
                                  <Trash2 />
                                  {t("cvEdit.editor.removeEntry")}
                                </Button>
                              ) : null}
                            </div>
                            {hasFields ? (
                              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {Object.entries(itemObj).map(
                                  ([fieldKey, fieldValue]) => (
                                    <div
                                      key={fieldKey}
                                      className={
                                        getFieldType(fieldValue) === "textarea"
                                          ? "md:col-span-2"
                                          : ""
                                      }
                                    >
                                      {renderField(
                                        fieldKey,
                                        fieldValue,
                                        `${path}[${index}].${fieldKey}`,
                                        labelForKey(fieldKey, t)
                                      )}
                                    </div>
                                  )
                                )}
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                {t("cvEdit.editor.noFields")}{" "}
                                {t("cvEdit.editor.structureHint")}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          ) : isObject ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {Object.entries((value as Record<string, unknown>) || {}).map(
                ([fieldKey, fieldValue]) => (
                  <div
                    key={fieldKey}
                    className={
                      getFieldType(fieldValue) === "textarea"
                        ? "md:col-span-2"
                        : undefined
                    }
                  >
                    {renderField(
                      fieldKey,
                      fieldValue,
                      `${path}.${fieldKey}`
                    )}
                  </div>
                )
              )}
            </div>
          ) : (
            <div>{renderField(key, value, path, sectionTitle)}</div>
          )}
        </div>
      );
    },
    [
      getFieldType,
      updateField,
      renderField,
      isEditing,
      t,
      askConfirm,
      setSectionOpen,
    ]
  );

  if (!formData) return null;

  const contactFields = formData.contact || {};
  const otherFields = Object.entries(formData).filter(
    ([key, value]) =>
      key !== "contact" &&
      key !== "createdAt" &&
      key !== "lastModified" &&
      key !== "template" &&
      key !== "updatedAt" &&
      key !== "version" &&
      value !== undefined &&
      value !== null &&
      value !== ""
  );

  return (
    <div className={`space-y-0 ${className}`}>
      {Object.keys(contactFields).length > 0 ? (
        <SectionBlock
          id={sectionAnchorId("contact")}
          title={t("cvEdit.sections.contact")}
          icon={<User className="h-4 w-4 text-muted-foreground" />}
          badge={Object.keys(contactFields).length}
          open={openIds.has("contact")}
          onOpenChange={(open) => setSectionOpen("contact", open)}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Object.entries(contactFields).map(([fieldKey, fieldValue]) => (
              <div key={fieldKey}>
                {renderField(
                  fieldKey,
                  fieldValue,
                  `contact.${fieldKey}`,
                  labelForKey(fieldKey, t)
                )}
              </div>
            ))}
          </div>
        </SectionBlock>
      ) : null}

      {otherFields.map(([key, value]) => {
        const sectionTitle = labelForKey(key, t);
        const itemCount = Array.isArray(value) ? value.length : undefined;

        return (
          <SectionBlock
            key={key}
            id={sectionAnchorId(key)}
            title={sectionTitle}
            icon={getSectionIcon(key)}
            badge={itemCount}
            open={openIds.has(key)}
            onOpenChange={(open) => setSectionOpen(key, open)}
          >
            {renderSection(key, value, key)}
          </SectionBlock>
        );
      })}

      <Dialog
        open={!!pending}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{pending?.title}</DialogTitle>
            <DialogDescription>{pending?.body}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setPending(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                pending?.onConfirm();
                setPending(null);
              }}
            >
              {t("cvEdit.editor.remove")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
