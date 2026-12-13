"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-body font-medium transition-colors duration-[var(--motion-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary hover:bg-primary/90",
        primary: "bg-primary hover:bg-primary/90",
        secondary: "bg-secondary hover:bg-secondary/80",
        outline:
          "border border-input bg-background text-foreground hover:bg-accent hover:text-accent-foreground",
        ghost: "text-foreground hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive hover:bg-destructive/90",
        link: "text-foreground underline-offset-4 hover:underline",
        /** Compact row action in data tables — bordered, not page primary. */
        table:
          "h-7 gap-1.5 rounded-sm border border-border bg-background px-2.5 text-caption font-medium text-foreground hover:bg-accent hover:text-accent-foreground [&_svg]:size-3.5",
      },
      size: {
        default: "h-9 px-4 py-2",
        md: "h-9 px-4 py-2",
        sm: "h-8 rounded-sm px-3 text-body-sm",
        lg: "h-10 rounded-sm px-6",
        icon: "h-9 w-9",
        /** Pair with variant=`table` overflow ⋯ when needed. */
        "icon-sm": "h-7 w-7 shrink-0 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

/** Inline color — Tailwind arbitrary `text-[hsl(var(--x))]` breaks on nested `)` and gets dropped. */
function variantColor(
  variant: VariantProps<typeof buttonVariants>["variant"]
): string | undefined {
  switch (variant) {
    case "default":
    case "primary":
    case null:
    case undefined:
      return "hsl(var(--primary-foreground))";
    case "secondary":
      return "hsl(var(--secondary-foreground))";
    case "destructive":
      return "hsl(var(--destructive-foreground))";
    case "outline":
    case "ghost":
    case "link":
    case "table":
      // Leave unset so className (e.g. text-destructive) can win.
      return undefined;
    default: {
      const _exhaustive: never = variant;
      return _exhaustive;
    }
  }
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  form?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      loading = false,
      disabled,
      children,
      style,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button";
    const color = variantColor(variant);
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        style={color ? { color, ...style } : style}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : null}
            {children}
          </>
        )}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
export default Button;
