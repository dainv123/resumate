"use client";

/**
 * Base = official shadcn new-york input.
 * Optional `label` / `error` / `helperText` / `leftIcon` / `rightIcon` are
 * Resumate wrappers — prefer composing Label + Input yourself for new code.
 */

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

const inputClassName =
  "flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id ?? props.name;
    const control = (
      <div className="relative w-full">
        {leftIcon ? (
          <div className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
            {leftIcon}
          </div>
        ) : null}
        <input
          type={type}
          id={inputId}
          className={cn(
            inputClassName,
            leftIcon && "pl-9",
            rightIcon && "pr-9",
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          ref={ref}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {rightIcon ? (
          <div className="pointer-events-none absolute right-3 top-1/2 z-10 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
            {rightIcon}
          </div>
        ) : null}
      </div>
    );

    if (!label && !error && !helperText) {
      return control;
    }

    return (
      <div className="w-full space-y-2">
        {label ? <Label htmlFor={inputId}>{label}</Label> : null}
        {control}
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : null}
        {helperText && !error ? (
          <p className="text-sm text-muted-foreground">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const areaId = id ?? props.name;
    const control = (
      <textarea
        id={areaId}
        className={cn(
          "flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-base placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
          error && "border-destructive focus-visible:ring-destructive",
          className
        )}
        ref={ref}
        aria-invalid={error ? true : undefined}
        {...props}
      />
    );

    if (!label && !error && !helperText) {
      return control;
    }

    return (
      <div className="w-full space-y-2">
        {label ? <Label htmlFor={areaId}>{label}</Label> : null}
        {control}
        {error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : null}
        {helperText && !error ? (
          <p className="text-sm text-muted-foreground">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Input, Textarea };
export default Input;
