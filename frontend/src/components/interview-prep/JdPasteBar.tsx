"use client";

// Data contract (READ-ONLY): interviewPrepApi.resolveJd from lib/interview-prep;
// saveInterviewPrepPrefill from lib/interview-prep-onboarding.

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Link2 } from "lucide-react";
import { interviewPrepApi } from "@/lib/interview-prep";
import { isInterviewPrepEnabled } from "@/lib/feature-flags";
import { useLanguage } from "@/contexts/LanguageContext";
import { saveInterviewPrepPrefill } from "@/lib/interview-prep-onboarding";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

const URL_PATTERN = /^https?:\/\//i;

export default function JdPasteBar() {
  const { t } = useLanguage();
  const router = useRouter();
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isInterviewPrepEnabled()) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const input = value.trim();
    if (!input) return;

    setError("");
    setLoading(true);
    try {
      let jobDescription = input;
      if (URL_PATTERN.test(input)) {
        const resolved = await interviewPrepApi.resolveJd(input);
        jobDescription = resolved.description;
      }
      saveInterviewPrepPrefill("", jobDescription);
      router.push("/dashboard/interview-prep");
    } catch {
      setError(t("interviewPrep.p2.jdBar.error"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sticky top-0 z-20 border-b border-border bg-card px-4 py-2 lg:px-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-4xl gap-2"
      >
        <div className="relative flex-1">
          <Link2
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={t("interviewPrep.p2.jdBar.placeholder")}
            className="pl-9"
          />
        </div>
        <Button
          type="submit"
          disabled={loading || !value.trim()}
          loading={loading}
        >
          {t("interviewPrep.p2.jdBar.cta")}
        </Button>
      </form>
      {error ? (
        <p className="mx-auto mt-1 max-w-4xl text-caption text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
