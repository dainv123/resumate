"use client";

import { GraduationCap, Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type PrepListEmptyProps = {
  onAdd: () => void;
};

export default function PrepListEmpty({ onAdd }: PrepListEmptyProps) {
  const { t } = useLanguage();

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader className="items-center text-center">
        <GraduationCap
          className="mb-2 size-10 text-muted-foreground"
          aria-hidden
        />
        <CardTitle>{t("interviewPrep.list.emptyTitle")}</CardTitle>
        <CardDescription>{t("interviewPrep.list.empty")}</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center pb-6">
        <Button type="button" onClick={onAdd}>
          <Plus />
          {t("interviewPrep.list.newPlan")}
        </Button>
      </CardContent>
    </Card>
  );
}
