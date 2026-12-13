"use client";

import Link from "next/link";
import { LayoutDashboard, Upload } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function TodayEmpty() {
  const { t } = useLanguage();

  return (
    <Card className="mx-auto max-w-lg">
      <CardHeader className="items-center text-center">
        <LayoutDashboard className="mb-2 size-10 text-muted-foreground" aria-hidden />
        <CardTitle>{t("today.empty.title")}</CardTitle>
        <CardDescription>{t("today.empty.body")}</CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center pb-6">
        <Button asChild>
          <Link href="/dashboard/cv">
            <Upload />
            {t("today.empty.cta")}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}
