"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type TruncatedTooltipProps = {
  text: string;
  className?: string;
  as?: "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div";
  side?: "top" | "right" | "bottom" | "left";
};

function shouldShowTooltip(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  if (trimmed === "-" || trimmed === "-" || trimmed === "–") return false;
  return true;
}

/** Truncated label + shadcn Tooltip with full text (skip empty / dash placeholders). */
export function TruncatedTooltip({
  text,
  className,
  as: Comp = "span",
  side = "top",
}: TruncatedTooltipProps) {
  if (!text?.trim()) {
    return null;
  }

  const classNames = cn("block min-w-0 truncate", className);

  if (!shouldShowTooltip(text)) {
    return <Comp className={classNames}>{text}</Comp>;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Comp className={classNames}>{text}</Comp>
      </TooltipTrigger>
      <TooltipContent side={side} className="max-w-sm break-words text-xs leading-snug">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}
