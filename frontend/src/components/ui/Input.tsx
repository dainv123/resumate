"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

const inputClassName =
  "flex h-9 w-full rounded-sm border border-input bg-background px-3 py-1 text-body text-foreground shadow-none transition-colors file:border-0 file:bg-transparent file:text-body file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50";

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
          <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            {leftIcon}
          </div>
        ) : null}
        <input
          type={type}
          id={inputId}
          className={cn(
            inputClassName,
            leftIcon && "pl-10",
            rightIcon && "pr-10",
            error && "border-destructive focus-visible:ring-destructive",
            className
          )}
          ref={ref}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        {rightIcon ? (
          <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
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
          <p className="text-body-sm text-destructive">{error}</p>
        ) : null}
        {helperText && !error ? (
          <p className="text-body-sm text-muted-foreground">{helperText}</p>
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
          "flex min-h-[5.5rem] w-full rounded-sm border border-input bg-background px-3 py-2 text-body text-foreground shadow-none placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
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
          <p className="text-body-sm text-destructive">{error}</p>
        ) : null}
        {helperText && !error ? (
          <p className="text-body-sm text-muted-foreground">{helperText}</p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Input, Textarea, inputClassName };
export default Input;
