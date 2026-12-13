"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircle,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Circle,
  CircleDot,
  Info,
  Tag,
  type LucideIcon,
} from "lucide-react";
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

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

/** Default leading icon per variant — every Badge shows a prefix icon. */
const VARIANT_ICONS: Record<BadgeVariant, LucideIcon> = {
  default: Circle,
  secondary: CircleDot,
  destructive: AlertCircle,
  outline: Tag,
  neutral: CircleDot,
  info: Info,
  warning: AlertTriangle,
  success: CheckCircle2,
  muted: Ban,
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  /** Leading icon (defaults to variant icon). Pass `null` to hide. */
  icon?: LucideIcon | null;
}

function Badge({
  className,
  variant,
  icon,
  children,
  ...props
}: BadgeProps) {
  const resolvedVariant = variant ?? "secondary";
  const Icon =
    icon === null
      ? null
      : icon ?? VARIANT_ICONS[resolvedVariant];

  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden /> : null}
      {children}
    </div>
  );
}

export { Badge, badgeVariants, VARIANT_ICONS };
