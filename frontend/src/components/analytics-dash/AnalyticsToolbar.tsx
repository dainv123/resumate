"use client";

import { CalendarRange, Download } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/Button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { ApplicationsAnalyticsRange } from "@/lib/analytics";
import { ANALYTICS_RANGES, rangeLabelKey } from "./analytics-derive";

type AnalyticsToolbarProps = {
  range: ApplicationsAnalyticsRange;
  onRangeChange: (range: ApplicationsAnalyticsRange) => void;
  onExport: () => void;
  exporting?: boolean;
};

export default function AnalyticsToolbar({
  range,
  onRangeChange,
  onExport,
  exporting,
}: AnalyticsToolbarProps) {
  const { t } = useLanguage();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-bold tracking-tight">
        {t("analyticsDash.title")}
      </h1>
      <div className="flex flex-wrap items-center gap-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <CalendarRange />
              {t(rangeLabelKey(range))}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-48 p-1">
            <ul className="space-y-0.5">
              {ANALYTICS_RANGES.map((id) => (
                <li key={id}>
                  <button
                    type="button"
                    className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => onRangeChange(id)}
                  >
                    {t(rangeLabelKey(id))}
                  </button>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onExport}
          loading={exporting}
          disabled={exporting}
        >
          <Download />
          {t("analyticsDash.exportCsv")}
        </Button>
      </div>
    </div>
  );
}
