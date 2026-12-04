import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded border bg-white px-3.5 text-[15px] text-ink placeholder:text-ink-300",
        "border-ink/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40",
        error && "border-warn",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
