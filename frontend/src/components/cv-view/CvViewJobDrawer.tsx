"use client";

import { X } from "lucide-react";
import type { JobDescription } from "@/lib/cv";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/Button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

type CvViewJobDrawerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jobDescription?: JobDescription | null;
};

export default function CvViewJobDrawer({
  open,
  onOpenChange,
  jobDescription,
}: CvViewJobDrawerProps) {
  const { t } = useLanguage();
  const empty =
    !jobDescription ||
    jobDescription.title === "No job description available";

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t("cvView.jobDrawer.title")}</DrawerTitle>
          <DrawerDescription>
            {empty
              ? t("cvView.jobDrawer.emptyHint")
              : [jobDescription.title, jobDescription.company]
                  .filter(Boolean)
                  .join(" · ")}
          </DrawerDescription>
        </DrawerHeader>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto px-4 pb-2">
          {empty ? (
            <p className="text-body-sm text-muted-foreground">
              {t("cvView.jobDrawer.emptyBody")}
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {jobDescription.location ? (
                  <Badge variant="secondary">{jobDescription.location}</Badge>
                ) : null}
                {jobDescription.experience ? (
                  <Badge variant="outline">{jobDescription.experience}</Badge>
                ) : null}
              </div>
              <div className="rounded-md border border-border bg-muted/30 p-4">
                <p className="whitespace-pre-wrap text-body text-foreground">
                  {jobDescription.description}
                </p>
              </div>
            </>
          )}
        </div>

        <DrawerFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            <X />
            {t("common.close")}
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
