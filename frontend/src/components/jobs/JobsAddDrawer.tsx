"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cvApi } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { buildJobTailorLink } from "./jobs-derive";

type JobsAddDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const emptyForm = () => ({
  title: "",
  company: "",
  location: "",
  description: "",
});

export default function JobsAddDrawer({
  open,
  onOpenChange,
}: JobsAddDrawerProps) {
  const { t } = useLanguage();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) setForm(emptyForm());
  }, [open]);

  const createMutation = useMutation({
    mutationFn: () =>
      cvApi.createJobDescription({
        title: form.title.trim(),
        description: form.description.trim(),
        company: form.company.trim() || undefined,
        location: form.location.trim() || undefined,
      }),
    onSuccess: (jd) => {
      void queryClient.invalidateQueries({ queryKey: ["job-descriptions"] });
      toast(t("jobs.toast.jdCreated"));
      onOpenChange(false);
      router.push(
        buildJobTailorLink({ jobDescriptionId: jd.id, cvId: undefined })
      );
    },
    onError: () => toast(t("jobs.toast.jdCreateFailed")),
  });

  const canSave =
    form.title.trim().length > 0 && form.description.trim().length > 0;

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="flex max-h-[90vh] w-full flex-col">
        <DrawerHeader>
          <DrawerTitle>{t("jobs.addDrawer.title")}</DrawerTitle>
        </DrawerHeader>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 pb-2">
          <Input
            label={t("jobs.addDrawer.titleField")}
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            placeholder={t("jobs.addDrawer.titlePlaceholder")}
            required
          />
          <Input
            label={t("jobs.addDrawer.company")}
            value={form.company}
            onChange={(e) =>
              setForm((f) => ({ ...f, company: e.target.value }))
            }
            placeholder={t("jobs.addDrawer.companyPlaceholder")}
          />
          <Input
            label={t("jobs.addDrawer.location")}
            value={form.location}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: e.target.value }))
            }
            placeholder={t("jobs.addDrawer.locationPlaceholder")}
          />
          <Textarea
            label={t("jobs.addDrawer.description")}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            placeholder={t("jobs.addDrawer.descriptionPlaceholder")}
            rows={8}
            required
          />
        </div>
        <DrawerFooter className="flex-row justify-end gap-2 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={createMutation.isPending}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={createMutation.isPending}
            disabled={!canSave}
            onClick={() => createMutation.mutate()}
          >
            {t("jobs.addDrawer.save")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
