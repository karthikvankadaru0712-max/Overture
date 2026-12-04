import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "w-full resize-none rounded border bg-white px-3.5 py-3 text-[15px] text-ink placeholder:text-ink-300",
        "border-ink/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal/40",
        error && "border-warn",
        className
      )}
      {...props}
    />
  )
);
Textarea.displayName = "Textarea";

export { Textarea };
