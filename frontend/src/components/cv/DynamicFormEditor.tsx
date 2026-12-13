"use client";

import React, { useCallback, useState } from "react";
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
  labelForKey,
  sectionAnchorId,
} from "@/components/cv-edit/cv-edit-derive";

interface DynamicFormEditorProps {
  formData: CVData;
  onUpdate: (path: string, value: string | string[] | object) => void;
  isEditing?: boolean;
  className?: string;
}

type PendingConfirm = {
  title: string;
  body: string;
  onConfirm: () => void;
} | null;

/** Flat accordion section — border divider only (no nested Card shells). */
function SectionBlock({
  id,
  title,
  icon,
  badge,
  defaultOpen = false,
  children,
}: {
  id: string;
  title: string;
  icon?: React.ReactNode;
  badge?: string | number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section id={id} className="scroll-mt-24 border-b border-border last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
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
            className="text-body-sm font-semibold text-foreground"
          />
          {badge !== undefined ? (
            <Badge variant="secondary">{String(badge)}</Badge>
          ) : null}
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
}: DynamicFormEditorProps) {
  const { t } = useLanguage();
  const [pending, setPending] = useState<PendingConfirm>(null);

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

  const getDefaultValueForField = useCallback((fieldName: string): unknown => {
    const lowerFieldName = fieldName.toLowerCase();

    if (
      lowerFieldName.includes("skill") ||
      lowerFieldName.includes("language")
    ) {
      return {
        technical: [],
        soft: [],
        languages: [],
      };
    }

    if (
      lowerFieldName.includes("education") ||
      lowerFieldName.includes("experience") ||
      lowerFieldName.includes("project") ||
      lowerFieldName.includes("certification")
    ) {
      return [];
    }

    if (lowerFieldName.includes("contact") || lowerFieldName.includes("info")) {
      return {
        phone: "",
        email: "",
        address: "",
        linkedin: "",
        github: "",
        website: "",
      };
    }

    if (lowerFieldName.includes("social") || lowerFieldName.includes("link")) {
      return {
        website: "",
        linkedin: "",
        github: "",
        twitter: "",
        portfolio: "",
      };
    }

    if (
      lowerFieldName.includes("achievement") ||
      lowerFieldName.includes("award")
    ) {
      return [];
    }

    if (lowerFieldName.includes("reference")) {
      return [];
    }

    return "";
  }, []);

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

  const emptyItemFromTemplate = (template: Record<string, unknown>) =>
    Object.keys(template).reduce(
      (acc, key) => {
        const value = template[key];
        if (Array.isArray(value)) {
          acc[key] = [];
        } else if (typeof value === "object" && value !== null) {
          acc[key] = {};
        } else {
          acc[key] = "";
        }
        return acc;
      },
      {} as Record<string, unknown>
    );

  const renderField = useCallback(
    (key: string, value: unknown, path: string, label?: string) => {
      const fieldType = getFieldType(value);
      const fieldLabel = label || labelForKey(key, t);

      if (fieldType === "array") {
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
                    const newArray = [...(Array.isArray(value) ? value : [])];
                    let newItem: Record<string, unknown> = {};
                    if (newArray.length > 0) {
                      newItem = emptyItemFromTemplate(
                        newArray[0] as Record<string, unknown>
                      );
                    }
                    newArray.push(newItem);
                    updateField(path, newArray);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden />
                  {t("cvEdit.editor.addItem", { label: fieldLabel })}
                </Button>
              )}
            </div>
            <div className="space-y-2">
              {((value as unknown[]) || []).map(
                (item: unknown, index: number) => {
                  if (item === undefined || item === null || item === "") {
                    return null;
                  }
                  return (
                    <div key={index} className="flex items-start gap-2">
                      {typeof item === "string" ? (
                        <Input
                          type="text"
                          value={item}
                          onChange={(e) => {
                            const newArray = [
                              ...(Array.isArray(value) ? value : []),
                            ];
                            newArray[index] = e.target.value;
                            updateField(path, newArray);
                          }}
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
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          onClick={() => {
                            const newArray = [
                              ...(Array.isArray(value) ? value : []),
                            ];
                            newArray.splice(index, 1);
                            updateField(path, newArray);
                          }}
                          aria-label={t("cvEdit.editor.remove")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          </div>
        );
      }

      if (fieldType === "object") {
        return (
          <div className="space-y-3">
            <p className="text-body-sm font-medium text-foreground">
              {fieldLabel}
            </p>
            <div className="space-y-4 pl-3 border-l border-border">
              {Object.entries(value || {})
                .filter(
                  ([, subValue]) => subValue !== undefined && subValue !== null
                )
                .map(([subKey, subValue]) => (
                  <div key={subKey} className="group relative">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        {renderField(subKey, subValue, `${path}.${subKey}`)}
                      </div>
                      {isEditing && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="mt-6 h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                          onClick={() => {
                            askConfirm(
                              t("cvEdit.editor.removeFieldTitle", {
                                name: subKey,
                              }),
                              t("cvEdit.editor.removeFieldBody"),
                              () => {
                                const newData = {
                                  ...(value as Record<string, unknown>),
                                };
                                delete newData[subKey];
                                updateField(path, newData);
                              }
                            );
                          }}
                          aria-label={t("cvEdit.editor.removeField")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        );
      }

      if (fieldType === "textarea") {
        return (
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>{fieldLabel}</Label>
              {isEditing && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive"
                  onClick={() => {
                    askConfirm(
                      t("cvEdit.editor.removeFieldTitle", { name: fieldLabel }),
                      t("cvEdit.editor.removeFieldBody"),
                      () => updateField(path, "")
                    );
                  }}
                  aria-label={t("cvEdit.editor.removeField")}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              )}
            </div>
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
          <div className="flex items-center justify-between gap-2">
            <Label>{fieldLabel}</Label>
            {isEditing && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={() => {
                  askConfirm(
                    t("cvEdit.editor.removeFieldTitle", { name: fieldLabel }),
                    t("cvEdit.editor.removeFieldBody"),
                    () => updateField(path, "")
                  );
                }}
                aria-label={t("cvEdit.editor.removeField")}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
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
    [getFieldType, updateField, isEditing, t, askConfirm]
  );

  const renderAddFieldRow = useCallback(
    (placeholder: string, onAdd: (fieldName: string) => void) => (
      <div className="mt-3 space-y-2">
        <Label>{placeholder}</Label>
        <div className="flex items-center gap-2">
          <Input
            type="text"
            placeholder={t("cvEdit.editor.fieldNamePlaceholder")}
            className="min-w-0 flex-1"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const fieldName = (e.target as HTMLInputElement).value.trim();
                if (fieldName) {
                  onAdd(fieldName);
                  (e.target as HTMLInputElement).value = "";
                }
              }
            }}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-9 shrink-0"
            onClick={(e) => {
              const input = (
                e.currentTarget as HTMLButtonElement
              ).parentElement?.querySelector("input");
              const fieldName = input?.value.trim();
              if (fieldName) {
                onAdd(fieldName);
                if (input) input.value = "";
              }
            }}
          >
            <Plus className="h-4 w-4" aria-hidden />
            {t("common.add")}
          </Button>
        </div>
      </div>
    ),
    [t]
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
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {isEditing && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const newArray = [...(value || [])];
                        let newItem: Record<string, unknown> = {};
                        if (newArray.length > 0) {
                          newItem = emptyItemFromTemplate(
                            newArray[0] as Record<string, unknown>
                          );
                        }
                        newArray.push(newItem);
                        updateField(path, newArray);
                      }}
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                      {t("cvEdit.editor.addItem", { label: sectionTitle })}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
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
                      <Trash2 className="h-4 w-4" aria-hidden />
                      {t("cvEdit.editor.removeAll")}
                    </Button>
                  </>
                )}
              </div>
              <div className="divide-y divide-border">
                {(value as unknown[])?.map((item: unknown, index: number) => {
                  const itemObj = (item as Record<string, unknown>) || {};
                  const hasFields = Object.keys(itemObj).length > 0;

                  return (
                    <div key={index} className="space-y-4 py-4 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-body-sm font-medium text-foreground">
                          {sectionTitle} {index + 1}
                        </p>
                        {isEditing && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => {
                              const newArray = [
                                ...(Array.isArray(value) ? value : []),
                              ];
                              newArray.splice(index, 1);
                              updateField(path, newArray);
                            }}
                            aria-label={t("cvEdit.editor.remove")}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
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
                        <p className="text-body-sm text-muted-foreground">
                          {t("cvEdit.editor.noFields")}
                          {(value as unknown[])?.length > 0 ? (
                            <>
                              {" "}
                              {t("cvEdit.editor.structureHint")}
                            </>
                          ) : null}
                        </p>
                      )}

                      {isEditing
                        ? renderAddFieldRow(
                            t("cvEdit.editor.addFieldFor", {
                              name: `${sectionTitle} ${index + 1}`,
                            }),
                            (fieldName) => {
                              const newData = { ...itemObj };
                              newData[fieldName] =
                                getDefaultValueForField(fieldName);
                              updateField(`${path}[${index}]`, newData);
                            }
                          )
                        : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : isObject ? (
            <div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {Object.entries((value as Record<string, unknown>) || {}).map(
                  ([fieldKey, fieldValue]) => (
                    <div
                      key={fieldKey}
                      className={`${
                        getFieldType(fieldValue) === "textarea"
                          ? "md:col-span-2"
                          : ""
                      } group relative`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="min-w-0 flex-1">
                          {renderField(
                            fieldKey,
                            fieldValue,
                            `${path}.${fieldKey}`
                          )}
                        </div>
                        {isEditing && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                            onClick={() => {
                              const newData = {
                                ...(value as Record<string, unknown>),
                              };
                              delete newData[fieldKey];
                              updateField(path, newData);
                            }}
                            aria-label={t("cvEdit.editor.removeField")}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  )
                )}
              </div>
              {isEditing
                ? renderAddFieldRow(
                    t("cvEdit.editor.addFieldFor", { name: sectionTitle }),
                    (fieldName) => {
                      const newData = {
                        ...(value as Record<string, unknown>),
                      };
                      newData[fieldName] = getDefaultValueForField(fieldName);
                      updateField(path, newData);
                    }
                  )
                : null}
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
      getDefaultValueForField,
      renderField,
      renderAddFieldRow,
      isEditing,
      t,
      askConfirm,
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
          defaultOpen
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {Object.entries(contactFields).map(([fieldKey, fieldValue]) => (
              <div key={fieldKey} className="group relative">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    {renderField(
                      fieldKey,
                      fieldValue,
                      `contact.${fieldKey}`,
                      labelForKey(fieldKey, t)
                    )}
                  </div>
                  {isEditing && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
                      onClick={() => {
                        const newData = { ...contactFields };
                        delete newData[fieldKey as keyof typeof contactFields];
                        updateField("contact", newData);
                      }}
                      aria-label={t("cvEdit.editor.removeField")}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {isEditing
            ? renderAddFieldRow(
                t("cvEdit.editor.addContactField"),
                (fieldName) => {
                  const newData = { ...contactFields };
                  newData[fieldName as keyof typeof contactFields] = "";
                  updateField("contact", newData);
                }
              )
            : null}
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
            defaultOpen={
              key === "name" ||
              key === "email" ||
              key === "phone" ||
              key === "summary" ||
              key === "experience"
            }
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
