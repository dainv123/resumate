"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-primary bg-primary text-white dark:text-primary-foreground",
        secondary:
          "border-secondary bg-secondary text-secondary-foreground",
        destructive:
          "border-destructive bg-destructive text-white",
        outline: "border-border bg-background text-foreground",
        /**
         * Semantic — solid fill + matching border + contrasting text
         * (DESIGN_TOKENS stage colors). No soft /15 tints.
         */
        neutral:
          "border-stage-applied bg-stage-applied text-white",
        info: "border-stage-screening bg-stage-screening text-white",
        warning:
          "border-stage-interview bg-stage-interview text-foreground",
        success: "border-stage-offer bg-stage-offer text-white",
        muted: "border-stage-closed bg-stage-closed text-white",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  /** Optional leading icon (a11y: decorative; label stays in children). */
  icon?: LucideIcon;
}

function Badge({ className, variant, icon: Icon, children, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden /> : null}
      {children}
    </div>
  );
}

export { Badge, badgeVariants };
