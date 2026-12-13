"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SquarePen } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type StubKind = "job" | "cv" | "project" | null;

const STUB_HREFS: Record<Exclude<StubKind, null>, string> = {
  job: "/dashboard/job-tailor",
  cv: "/dashboard/cv",
  project: "/dashboard/projects",
};

export default function QuickAddMenu() {
  const router = useRouter();
  const { t } = useLanguage();
  const [stub, setStub] = useState<StubKind>(null);

  const stubCopy =
    stub === null
      ? null
      : {
          title: t(`shell.quickAdd.${stub}Title`),
          body: t(`shell.quickAdd.${stub}Body`),
          primary: t(`shell.quickAdd.${stub}Primary`),
          href: STUB_HREFS[stub],
        };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("shell.quickAdd.new")}
          >
            <SquarePen />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setStub("job")}>
            {t("shell.quickAdd.newJob")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setStub("cv")}>
            {t("shell.quickAdd.newCv")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setStub("project")}>
            {t("shell.quickAdd.newProject")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={stub !== null} onOpenChange={(open) => !open && setStub(null)}>
        {stubCopy && (
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{stubCopy.title}</DialogTitle>
              <DialogDescription>{stubCopy.body}</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setStub(null)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  const href = stubCopy.href;
                  setStub(null);
                  router.push(href);
                }}
              >
                {stubCopy.primary}
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
